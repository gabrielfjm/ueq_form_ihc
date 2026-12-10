import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { chromium } from "playwright";
import { DOCUMENTOS, PASTA_FONTES, caminhoDaFonte } from "../src/lib/documentacao/catalogo";
import { NOME_DIAGRAMA, PASTA_DIAGRAMAS, blocosMermaid, fontesDosDiagramas, nomeDoDiagrama } from "../src/lib/documentacao/diagramas";
import { IDIOMAS_TRADUZIDOS, arquivoTraduzido } from "../src/lib/documentacao/idiomas";

// pnpm docs:diagramas: gera um SVG por diagrama Mermaid dos documentos do catálogo e apaga os que
// nenhum documento usa mais. Rode depois de mudar um diagrama num .md
const require = createRequire(import.meta.url);
const mermaid = readFileSync(require.resolve("mermaid/dist/mermaid.min.js"), "utf8");

// Documento em produção pode ainda não ter arquivo: entra quando a equipe escrever
mkdirSync(PASTA_FONTES, { recursive: true });
const diagramas = new Map<string, string>();
for (const documento of DOCUMENTOS.filter(({ arquivo }) => existsSync(arquivo))) {
  const traducoes = IDIOMAS_TRADUZIDOS.map((idioma) => arquivoTraduzido(documento.arquivo, idioma))
    .filter((traduzido) => existsSync(traduzido))
    .map((traduzido) => readFileSync(traduzido, "utf8"));
  fontesDosDiagramas(readFileSync(documento.arquivo, "utf8"), traducoes).forEach((codigo, posicao) => {
    if (codigo === undefined) return;
    diagramas.set(nomeDoDiagrama(codigo), codigo);
    // Todo diagrama publica o arquivo-fonte para baixar. A pasta guarda também fontes de outras ferramentas, então nada é apagado
    writeFileSync(caminhoDaFonte(documento, posicao), `${codigo.replace(/\r\n/g, "\n").trim()}\n`);
  });
  // Os diagramas são em inglês em todos os idiomas, inclusive no original, e as traduções os copiam sem mudar
  // (pnpm docs:conferir confere). Um diagrama de tradução fora do original ainda ganha SVG, para não quebrar a página
  for (const idioma of IDIOMAS_TRADUZIDOS) {
    const traduzido = arquivoTraduzido(documento.arquivo, idioma);
    if (!existsSync(traduzido)) continue;
    for (const codigo of blocosMermaid(readFileSync(traduzido, "utf8"))) diagramas.set(nomeDoDiagrama(codigo), codigo);
  }
}

mkdirSync(PASTA_DIAGRAMAS, { recursive: true });
const navegador = await chromium.launch();
const pagina = await navegador.newPage();
await pagina.setContent("<!doctype html><html><body></body></html>");
await pagina.addScriptTag({ content: mermaid });
// securityLevel strict: o SVG não leva script nem link clicável
await pagina.evaluate(() => window.mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: "default" }));

let gerados = 0;
for (const [nome, codigo] of diagramas) {
  // Dentro de <img> o SVG precisa ser XML válido e ter tamanho próprio: o Mermaid devolve HTML (<br> sem
  // fechar nos rótulos) e width="100%". O XMLSerializer fecha as tags, e o tamanho vem do viewBox
  const svg = await pagina.evaluate(
    async ({ id, texto }) => {
      const recipiente = document.createElement("div");
      recipiente.innerHTML = (await window.mermaid.render(id, texto)).svg;
      const elemento = recipiente.querySelector("svg");
      if (!elemento) throw new Error(`O Mermaid não gerou SVG para ${id}`);
      const [, , largura = 0, altura = 0] = (elemento.getAttribute("viewBox") ?? "").split(/\s+/).map(Number);
      elemento.setAttribute("width", String(Math.ceil(largura)));
      elemento.setAttribute("height", String(Math.ceil(altura)));
      elemento.style.removeProperty("max-width");
      return new XMLSerializer().serializeToString(elemento);
    },
    { id: `d${nome.slice(0, 12)}`, texto: codigo },
  );
  writeFileSync(join(PASTA_DIAGRAMAS, nome), svg);
  gerados++;
}
await navegador.close();

const usados = new Set(diagramas.keys());
const apagados = readdirSync(PASTA_DIAGRAMAS).filter((arquivo) => NOME_DIAGRAMA.test(arquivo) && !usados.has(arquivo));
for (const arquivo of apagados) rmSync(join(PASTA_DIAGRAMAS, arquivo));
console.log(`${gerados} diagramas gerados em ${PASTA_DIAGRAMAS}; ${apagados.length} sem uso apagados`);

declare global {
  interface Window {
    mermaid: {
      initialize(opcoes: Record<string, unknown>): void;
      render(id: string, texto: string): Promise<{ svg: string }>;
    };
  }
}
