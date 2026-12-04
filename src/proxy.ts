import { NextResponse, type NextRequest } from "next/server";
import { CABECALHO_IDIOMA, ehCodigoIdioma, PARAMETRO_IDIOMA } from "@/idiomas/codigos";
import { COOKIE_SESSAO } from "@/lib/cookie-sessao";
import { COOKIE_IDIOMA } from "@/traducao/cookie";

// Páginas abertas a qualquer pessoa, que os buscadores indexam em cada idioma
const PUBLICAS = /^\/(?:entrar|cadastrar|privacidade|documentacao)(?:\/|$)/;

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  // O cabeçalho do idioma só vale vindo daqui, nunca de quem fez o pedido
  const cabecalhos = new Headers(request.headers);
  cabecalhos.delete(CABECALHO_IDIOMA);
  const seguir = () => NextResponse.next({ request: { headers: cabecalhos } });

  if (pathname === "/" || PUBLICAS.test(pathname)) {
    const idioma = searchParams.get(PARAMETRO_IDIOMA);
    if (!ehCodigoIdioma(idioma)) return seguir();
    // /?idioma=de abre em alemão mesmo sem cookie, como o buscador vê. Quem chegou por esse endereço
    // continua em alemão ao navegar, porque o idioma fica também neste navegador
    cabecalhos.set(CABECALHO_IDIOMA, idioma);
    const resposta = seguir();
    if (request.cookies.get(COOKIE_IDIOMA)?.value !== idioma) {
      resposta.cookies.set(COOKIE_IDIOMA, idioma, {
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60 * 24 * 365,
        path: "/",
      });
    }
    return resposta;
  }

  // Checagem otimista: só olha se há cookie de sessão. Cada página e ação do pesquisador confere
  // a sessão no banco com exigirPesquisador, então um cookie inválido não passa dali
  if (request.cookies.has(COOKIE_SESSAO)) return seguir();

  const entrar = new URL("/entrar", request.url);
  entrar.searchParams.set("voltar", pathname + request.nextUrl.search);
  return NextResponse.redirect(entrar);
}

// Tudo é da área do pesquisador, menos as páginas públicas (acima), as do participante (/r/...), os downloads
// da documentação, os ícones, o robots.txt, o sitemap.xml e o arquivo de verificação do Google Search Console
// (public/google….html), que nunca exigem sessão. Rota nova do pesquisador já nasce protegida
export const config = {
  matcher: ["/((?!r/|api/documentacao|_next/|favicon.ico|icon.svg|apple-icon|robots.txt|sitemap.xml|google[0-9a-f]+\\.html).*)"],
};
