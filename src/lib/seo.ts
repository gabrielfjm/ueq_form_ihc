import "server-only";
import type { Metadata } from "next";
import { IDIOMA_PADRAO, IDIOMAS, infoIdioma, type CodigoIdioma } from "@/idiomas";
import { PARAMETRO_IDIOMA } from "@/idiomas/codigos";
import { idiomaDoEndereco, idiomaExibido, tradutor } from "@/traducao/servidor";

// Endereço público da ferramenta: os links canônicos e o sitemap apontam sempre para a produção
export const URL_DO_SITE = new URL(
  process.env.URL_PUBLICA ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
);

// A página inicial e a política de privacidade saem nos 37 idiomas. O texto da documentação existe só em
// português e inglês: nos outros idiomas ela mostra o inglês, então para o buscador ela tem só esses dois
export type Alcance = "todos" | "portugues-e-ingles";

const IDIOMA_INTERNACIONAL: CodigoIdioma = "en";

export function idiomasDoAlcance(alcance: Alcance): CodigoIdioma[] {
  return alcance === "todos" ? IDIOMAS.map((idioma) => idioma.codigo) : [IDIOMA_PADRAO, IDIOMA_INTERNACIONAL];
}

// O português fica no endereço sem parâmetro; os outros idiomas, em ?idioma=
export function enderecoNoIdioma(caminho: string, idioma: CodigoIdioma): string {
  return idioma === IDIOMA_PADRAO ? caminho : `${caminho}?${PARAMETRO_IDIOMA}=${idioma}`;
}

// hreflang de cada idioma, mais o x-default (o inglês, para quem fala uma língua que a ferramenta não tem)
export function enderecosPorIdioma(caminho: string, alcance: Alcance): Record<string, string> {
  const enderecos: Record<string, string> = {};
  for (const idioma of idiomasDoAlcance(alcance)) {
    enderecos[infoIdioma(idioma).lang] = new URL(enderecoNoIdioma(caminho, idioma), URL_DO_SITE).toString();
  }
  enderecos["x-default"] = new URL(enderecoNoIdioma(caminho, IDIOMA_INTERNACIONAL), URL_DO_SITE).toString();
  return enderecos;
}

// O endereço canônico é o do idioma pedido no endereço. Sem pedido, é o português, o padrão
async function idiomaCanonico(alcance: Alcance): Promise<CodigoIdioma> {
  const pedido = await idiomaDoEndereco();
  if (!pedido) return IDIOMA_PADRAO;
  return idiomasDoAlcance(alcance).includes(pedido) ? pedido : IDIOMA_INTERNACIONAL;
}

type Publica = { caminho: string; titulo: string; descricao: string; alcance?: Alcance };

// Título, descrição, canônico, hreflang e cartão de compartilhamento de uma página pública
export async function metadadosPublicos({ caminho, titulo, descricao, alcance = "todos" }: Publica): Promise<Metadata> {
  const canonico = enderecoNoIdioma(caminho, await idiomaCanonico(alcance));
  const [exibido, t] = await Promise.all([idiomaExibido(), tradutor()]);
  return {
    title: titulo,
    description: descricao,
    alternates: { canonical: canonico, languages: enderecosPorIdioma(caminho, alcance) },
    openGraph: {
      type: "website",
      url: canonico,
      title: titulo,
      description: descricao,
      siteName: t("Ferramenta UEQ"),
      locale: infoIdioma(exibido).lang.replace("-", "_"),
    },
    twitter: { card: "summary", title: titulo, description: descricao },
  };
}
