import type { Metadata } from "next";
import { metadadosPublicos } from "@/lib/seo";
import { notFound } from "next/navigation";
import { documentoPeloSlug } from "@/lib/documentacao/catalogo";
import { enderecoDaPagina, lerPagina } from "@/lib/documentacao/paginas";
import { tradutor } from "@/traducao/servidor";
import { PaginaSecao } from "../../PaginaSecao";
import { leituraAtual } from "../../leitura";

type Propriedades = { params: Promise<{ documento: string; secao: string }> };

// Só o que está no catálogo e no próprio documento existe: o endereço nunca vira caminho de arquivo
async function lerDaRota(params: Propriedades["params"]) {
  const { documento: slug, secao } = await params;
  const documento = documentoPeloSlug(slug);
  const lida = documento ? lerPagina(documento, secao, undefined, await leituraAtual()) : null;
  if (!documento || !lida) notFound();
  return { documento, lida };
}

export async function generateMetadata({ params }: Propriedades): Promise<Metadata> {
  const t = await tradutor();
  const { documento, lida } = await lerDaRota(params);
  return metadadosPublicos({
    caminho: enderecoDaPagina(documento, lida.secao.slug),
    titulo: t("{titulo} · Documentação · Ferramenta UEQ", { titulo: `${lida.pagina.titulo} · ${lida.tituloDocumento}` }),
    descricao: lida.pagina.resumo || t(documento.descricao),
    alcance: "portugues-e-ingles",
  });
}

export default async function PaginaSecaoDaRota({ params }: Propriedades) {
  const { documento, lida } = await lerDaRota(params);
  return <PaginaSecao documento={documento} lida={lida} />;
}
