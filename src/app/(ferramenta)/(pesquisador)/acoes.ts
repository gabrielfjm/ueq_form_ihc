"use server";

import type { Route } from "next";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ehIdioma } from "@/idiomas";
import { PARAMETRO_IDIOMA } from "@/idiomas/codigos";
import { banco } from "@/lib/banco";
import { encerrarSessao, pesquisadorDaSessao } from "@/lib/sessao";
import { lembrarIdioma } from "@/traducao/servidor";

export async function sair(): Promise<void> {
  await encerrarSessao();
  redirect("/?aviso=saiu");
}

// Seletor de idioma da barra (com e sem login). Com login, faz o mesmo que Minha conta › Idioma: muda o
// idioma da conta, que é também o idioma padrão dos estudos novos. Sem login, fica só neste navegador
export async function trocarIdioma(dados: FormData): Promise<void> {
  const idioma = dados.get("idioma");
  if (!ehIdioma(idioma)) return;
  const pesquisador = await pesquisadorDaSessao();
  if (pesquisador) await banco.pesquisador.update({ where: { id: pesquisador.id }, data: { idioma } });
  await lembrarIdioma(idioma);
  // Num endereço com o idioma (/?idioma=de, como vem do buscador), é ele que manda: troca junto
  const cabecalhos = await headers();
  const origem = enderecoComIdioma(cabecalhos.get("referer"), cabecalhos.get("host"), idioma);
  if (origem) redirect(origem as Route);
  // A página continua a mesma, já no idioma novo: a barra e as páginas são do layout
  revalidatePath("/", "layout");
}

// Só a página de onde a troca saiu, neste mesmo site, e nunca um caminho como //outro-site
function enderecoComIdioma(referer: string | null, host: string | null, idioma: string): string | null {
  if (!referer || !host) return null;
  try {
    const url = new URL(referer);
    if (url.host !== host || !url.pathname.startsWith("/") || url.pathname.startsWith("//")) return null;
    if (!url.searchParams.has(PARAMETRO_IDIOMA)) return null;
    url.searchParams.set(PARAMETRO_IDIOMA, idioma);
    return url.pathname + url.search + url.hash;
  } catch {
    return null;
  }
}
