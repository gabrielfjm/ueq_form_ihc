import { createHash } from "node:crypto";

// Os diagramas Mermaid dos .md viram SVG no pnpm docs:diagramas, e não no navegador: a ferramenta não
// carrega a biblioteca e cada diagrama vira uma imagem com texto alternativo. O nome do arquivo é o hash
// do código do diagrama, então mudar o diagrama no .md exige gerar de novo (um teste confere)
export const PASTA_DIAGRAMAS = "docs/documentacao/diagramas";
export const NOME_DIAGRAMA = /^[0-9a-f]{12}\.svg$/;

// A quebra de linha não entra no hash: o mesmo .md salvo com CRLF no Windows aponta para o mesmo SVG
export function nomeDoDiagrama(codigo: string): string {
  return `${createHash("sha256").update(codigo.replace(/\r\n/g, "\n").trim()).digest("hex").slice(0, 12)}.svg`;
}

export function blocosMermaid(markdown: string): string[] {
  return [...markdown.matchAll(/^```mermaid\r?\n([\s\S]*?)^```/gm)].map((bloco) => bloco[1] ?? "");
}

// Diagrama desenhado pela equipe em outra ferramenta (o Astah do Jean) entra no .md em português como imagem
// do SVG exportado, na pasta dos diagramas: ![legenda](diagramas/01%20-%20Conta%20e%20estudos.svg). Ele
// ocupa a vaga de um diagrama Mermaid, que a tradução continua mostrando em inglês
const IMAGEM_DE_DIAGRAMA = /^!\[[^\]]*\]\(diagramas\/([^)\s]+\.svg)\)\s*$/;

export function diagramaDaEquipe(linha: string): string | undefined {
  const caminho = IMAGEM_DE_DIAGRAMA.exec(linha.trim())?.[1];
  if (!caminho) return undefined;
  try {
    return decodeURIComponent(caminho);
  } catch {
    return undefined;
  }
}

export type VagaDeDiagrama = { tipo: "mermaid"; codigo: string } | { tipo: "equipe"; arquivo: string };

// Os diagramas do documento na ordem: cada vaga é um bloco Mermaid ou uma imagem de diagrama da equipe.
// A posição da vaga numera o arquivo-fonte .mmd e casa o original com a tradução
export function vagasDeDiagrama(markdown: string): VagaDeDiagrama[] {
  const vagas: VagaDeDiagrama[] = [];
  const padrao = /^```mermaid\r?\n([\s\S]*?)^```|^!\[[^\]\n]*\]\(diagramas\/[^)\s]+\.svg\)[ \t]*$/gm;
  for (const encontro of markdown.matchAll(padrao)) {
    if (encontro[1] !== undefined) vagas.push({ tipo: "mermaid", codigo: encontro[1] });
    else {
      const arquivo = diagramaDaEquipe(encontro[0]);
      if (arquivo) vagas.push({ tipo: "equipe", arquivo });
    }
  }
  return vagas;
}

export function diagramasDaEquipe(markdown: string): string[] {
  return vagasDeDiagrama(markdown).flatMap((vaga) => (vaga.tipo === "equipe" ? [vaga.arquivo] : []));
}

// O SVG exportado pelo Astah tem largura e altura fixas e nenhum viewBox: dentro de <img> com largura
// menor ele seria cortado, não reduzido. O viewBox vai na hora de servir, sem mexer no arquivo da equipe
export function comViewBox(svg: string): string {
  return svg.replace(/<svg\b[^>]*>/, (abertura) => {
    if (/\sviewBox=/.test(abertura)) return abertura;
    const largura = /\swidth="([\d.]+)"/.exec(abertura)?.[1];
    const altura = /\sheight="([\d.]+)"/.exec(abertura)?.[1];
    return largura && altura ? abertura.replace(/^<svg/, `<svg viewBox="0 0 ${largura} ${altura}"`) : abertura;
  });
}

// O código Mermaid de cada vaga, que vira o arquivo-fonte .mmd daquela posição. Na vaga de um diagrama da
// equipe, o código vem da tradução, que continua com o Mermaid em inglês; sem tradução, a vaga fica sem fonte
export function fontesDosDiagramas(original: string, traducoes: readonly string[]): (string | undefined)[] {
  const blocosDasTraducoes = traducoes.map(blocosMermaid);
  return vagasDeDiagrama(original).map((vaga, posicao) =>
    vaga.tipo === "mermaid" ? vaga.codigo : blocosDasTraducoes.map((blocos) => blocos[posicao]).find((codigo) => codigo !== undefined),
  );
}
