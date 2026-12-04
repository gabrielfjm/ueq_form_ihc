import type { Metadata } from "next";
import { IDIOMAS } from "@/idiomas";
import { REPOSITORIO } from "@/lib/documentacao/catalogo";
import { metadadosPublicos, URL_DO_SITE } from "@/lib/seo";
import { pesquisadorDaSessao } from "@/lib/sessao";
import { DESCRICAO_DA_FERRAMENTA, TITULO_DA_PAGINA_INICIAL } from "@/lib/textos-de-busca";
import { PaginaInicial, avisoDaPaginaInicial } from "./PaginaInicial";
import { tradutor } from "@/traducao/servidor";

export async function generateMetadata(): Promise<Metadata> {
  const t = await tradutor();
  return metadadosPublicos({ caminho: "/", titulo: t(TITULO_DA_PAGINA_INICIAL), descricao: t(DESCRICAO_DA_FERRAMENTA) });
}

type Propriedades = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// Dados estruturados (schema.org) para os buscadores entenderem que é uma aplicação web gratuita
async function dadosEstruturados(): Promise<string> {
  const t = await tradutor();
  const dados = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: t("Ferramenta UEQ"),
    alternateName: ["UEQ online", "UEQ Tool"],
    url: URL_DO_SITE.toString(),
    description: t(DESCRICAO_DA_FERRAMENTA),
    applicationCategory: "ResearchApplication",
    operatingSystem: "Web",
    browserRequirements: "Requires JavaScript",
    inLanguage: IDIOMAS.map((idioma) => idioma.lang),
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    license: "https://opensource.org/licenses/MIT",
    codeRepository: REPOSITORIO,
  };
  // Escapa o < para nenhum texto traduzido fechar o <script> antes da hora
  return JSON.stringify(dados).replace(/</g, "\\u003c");
}

export default async function Inicio({ searchParams }: Propriedades) {
  const { aviso } = await searchParams;
  const [logado, json] = await Promise.all([pesquisadorDaSessao(), dadosEstruturados()]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
      <PaginaInicial logado={Boolean(logado)} aviso={avisoDaPaginaInicial(aviso)} />
    </>
  );
}
