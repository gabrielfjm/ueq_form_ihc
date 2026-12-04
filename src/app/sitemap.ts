import type { MetadataRoute } from "next";
import { DOCUMENTOS, documentoPronto, enderecoDoDocumento } from "@/lib/documentacao/catalogo";
import { enderecoDaPagina, estruturaDe } from "@/lib/documentacao/paginas";
import { enderecoNoIdioma, enderecosPorIdioma, idiomasDoAlcance, URL_DO_SITE, type Alcance } from "@/lib/seo";

// /sitemap.xml: cada página pública em cada idioma, com os endereços dos outros idiomas (hreflang)
function emCadaIdioma(caminho: string, alcance: Alcance, prioridade: number): MetadataRoute.Sitemap {
  const idiomas = enderecosPorIdioma(caminho, alcance);
  return idiomasDoAlcance(alcance).map((idioma) => ({
    url: new URL(enderecoNoIdioma(caminho, idioma), URL_DO_SITE).toString(),
    changeFrequency: "monthly",
    priority: prioridade,
    alternates: { languages: idiomas },
  }));
}

// A documentação publicada: cada documento e, nos divididos em páginas, cada seção e cada parte
function caminhosDaDocumentacao(): string[] {
  const caminhos: string[] = [];
  for (const documento of DOCUMENTOS.filter(documentoPronto)) {
    caminhos.push(enderecoDoDocumento(documento));
    const estrutura = estruturaDe(documento);
    if (!estrutura || estrutura.inteiro) continue;
    for (const secao of estrutura.secoes) {
      caminhos.push(enderecoDaPagina(documento, secao.slug));
      for (const parte of secao.partes) caminhos.push(enderecoDaPagina(documento, secao.slug, parte.slug));
    }
  }
  return caminhos;
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...emCadaIdioma("/", "todos", 1),
    ...emCadaIdioma("/privacidade", "todos", 0.3),
    ...caminhosDaDocumentacao().flatMap((caminho) =>
      emCadaIdioma(caminho, "portugues-e-ingles", caminho === "/documentacao" ? 0.6 : 0.4),
    ),
  ];
}
