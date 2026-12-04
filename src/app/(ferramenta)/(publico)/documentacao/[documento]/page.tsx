import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { documentoPeloSlug, enderecoDoDocumento } from "@/lib/documentacao/catalogo";
import { metadadosPublicos } from "@/lib/seo";
import { aberturaDoDocumento } from "@/lib/documentacao/paginas";
import { PaginaDocumento } from "../PaginaDocumento";
import { tradutor } from "@/traducao/servidor";
import { leituraAtual } from "../leitura";

type Propriedades = { params: Promise<{ documento: string }> };

// Só os documentos do catálogo existem: o endereço nunca vira caminho de arquivo
async function documentoDaRota(params: Propriedades["params"]) {
  const documento = documentoPeloSlug((await params).documento);
  if (!documento) notFound();
  return documento;
}

export async function generateMetadata({ params }: Propriedades): Promise<Metadata> {
  const t = await tradutor();
  const documento = await documentoDaRota(params);
  // Documento em produção não é lido: a página mostra só o aviso, com o nome do catálogo
  const titulo = aberturaDoDocumento(documento, await leituraAtual())?.renderizado.titulo || documento.rotulo;
  return metadadosPublicos({
    caminho: enderecoDoDocumento(documento),
    titulo: t("{titulo} · Documentação · Ferramenta UEQ", { titulo: titulo }),
    descricao: t(documento.descricao),
    alcance: "portugues-e-ingles",
  });
}

export default async function PaginaDocumentoDaRota({ params }: Propriedades) {
  const documento = await documentoDaRota(params);
  return <PaginaDocumento documento={documento} abertura={aberturaDoDocumento(documento, await leituraAtual())} />;
}
