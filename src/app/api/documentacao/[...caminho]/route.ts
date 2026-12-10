import { readFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { DOCUMENTOS, DOWNLOADS_PUBLICADOS, documentoPronto } from "@/lib/documentacao/catalogo";
import { NOME_DIAGRAMA, PASTA_DIAGRAMAS, blocosMermaid, comViewBox, diagramasDaEquipe, nomeDoDiagrama } from "@/lib/documentacao/diagramas";
import { IDIOMAS_TRADUZIDOS, IDIOMA_SUBSTITUTO, arquivoTraduzido } from "@/lib/documentacao/idiomas";

const TIPOS: Record<string, string> = {
  csv: "text/csv; charset=utf-8",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  mmd: "text/plain; charset=utf-8",
  // projeto do Astah: só o próprio Astah abre
  asta: "application/octet-stream",
};

// Diagramas dos documentos já publicados, no original e nas traduções (em inglês); os dos documentos em produção não saem.
// Os da equipe (SVG exportado do Astah) saem pelo nome do arquivo, só os que um documento publicado mostra
async function diagramasPublicados(): Promise<{ mermaid: Set<string>; equipe: Set<string> }> {
  const prontos = DOCUMENTOS.filter(documentoPronto).map((documento) => documento.arquivo);
  const arquivos = [...prontos, ...IDIOMAS_TRADUZIDOS.flatMap((idioma) => prontos.map((arquivo) => arquivoTraduzido(arquivo, idioma)))];
  const textos = await Promise.all(arquivos.map((arquivo) => readFile(join(process.cwd(), arquivo), "utf8").catch(() => "")));
  return {
    mermaid: new Set(textos.flatMap((texto) => blocosMermaid(texto).map(nomeDoDiagrama))),
    equipe: new Set(textos.flatMap(diagramasDaEquipe)),
  };
}

const CABECALHOS_SVG = {
  "Content-Type": "image/svg+xml",
  // img-src data: só para imagens que o Mermaid embute no próprio SVG (ícones de forma img)
  "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; img-src data:",
  "X-Content-Type-Options": "nosniff",
};

function decodificar(nome: string): string | undefined {
  try {
    return decodeURIComponent(nome);
  } catch {
    return undefined;
  }
}

// Serve os diagramas da documentação e os arquivos para baixar, sem sessão, como a documentação. O caminho
// do pedido só escolhe entre nomes conhecidos: nenhum arquivo fora da lista sai daqui
export async function GET(_request: Request, { params }: { params: Promise<{ caminho: string[] }> }) {
  const { caminho } = await params;

  if (caminho.length === 2 && caminho[0] === "diagramas") {
    const nome = caminho[1] ?? "";
    const publicados = await diagramasPublicados();
    if (NOME_DIAGRAMA.test(nome) && publicados.mermaid.has(nome)) {
      const svg = await readFile(join(process.cwd(), PASTA_DIAGRAMAS, nome)).catch(() => null);
      if (!svg) return new Response("Diagrama não encontrado. Rode pnpm docs:diagramas.", { status: 404 });
      // o nome é o hash do diagrama: o mesmo nome é sempre o mesmo desenho
      return new Response(new Uint8Array(svg), { headers: { ...CABECALHOS_SVG, "Cache-Control": "public, max-age=31536000, immutable" } });
    }
    // O Next pode entregar o segmento ainda codificado (%20, acentos): o nome só vale se estiver na lista
    const daEquipe = [nome, decodificar(nome)].find((candidato) => candidato && publicados.equipe.has(candidato));
    if (daEquipe) {
      const svg = await readFile(join(process.cwd(), PASTA_DIAGRAMAS, daEquipe), "utf8").catch(() => null);
      if (!svg) return new Response("Diagrama não encontrado.", { status: 404 });
      // o nome não muda quando a equipe exporta de novo: o navegador confere a cada hora
      return new Response(comViewBox(svg), { headers: { ...CABECALHOS_SVG, "Cache-Control": "public, max-age=3600" } });
    }
  }

  // /api/documentacao/requisitos.csv é o original; /api/documentacao/en/requisitos.csv, a versão em inglês das traduções
  const emIngles = caminho.length === 2 && caminho[0] === IDIOMA_SUBSTITUTO;
  const nome = emIngles ? caminho[1] : caminho.length === 1 ? caminho[0] : undefined;
  const download = nome ? DOWNLOADS_PUBLICADOS.find((candidato) => basename(candidato.arquivo) === nome) : undefined;
  if (!download) return new Response("Arquivo da documentação não encontrado.", { status: 404 });
  const arquivo = emIngles ? arquivoTraduzido(download.arquivo, IDIOMA_SUBSTITUTO) : download.arquivo;
  const conteudo = await readFile(join(process.cwd(), arquivo)).catch(() => null);
  if (!conteudo) return new Response("Arquivo da documentação não encontrado.", { status: 404 });
  const extensao = download.arquivo.split(".").pop() ?? "";
  return new Response(new Uint8Array(conteudo), {
    headers: {
      "Content-Type": TIPOS[extensao] ?? "application/octet-stream",
      // attachment: o navegador baixa em vez de abrir outra aba (docs/ihc.md §4.4)
      "Content-Disposition": `attachment; filename="${basename(download.arquivo)}"`,
      "Cache-Control": "no-store",
    },
  });
}
