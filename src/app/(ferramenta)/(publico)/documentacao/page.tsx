import type { Metadata } from "next";
import { VISAO_GERAL } from "@/lib/documentacao/catalogo";
import { metadadosPublicos } from "@/lib/seo";
import { aberturaDoDocumento } from "@/lib/documentacao/paginas";
import { PaginaDocumento } from "./PaginaDocumento";
import { tradutor } from "@/traducao/servidor";
import { leituraAtual } from "./leitura";

export async function generateMetadata(): Promise<Metadata> {
  const t = await tradutor();
  return metadadosPublicos({
    caminho: "/documentacao",
    titulo: t("Documentação · Ferramenta UEQ"),
    descricao: t(VISAO_GERAL.descricao),
    alcance: "portugues-e-ingles",
  });
}

// Pública: a ferramenta é de código aberto e a documentação não tem nada de estudo ou de pessoa
export default async function PaginaDocumentacao() {
  return <PaginaDocumento documento={VISAO_GERAL} abertura={aberturaDoDocumento(VISAO_GERAL, await leituraAtual())} />;
}
