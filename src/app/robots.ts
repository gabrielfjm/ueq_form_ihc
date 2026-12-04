import type { MetadataRoute } from "next";
import { URL_DO_SITE } from "@/lib/seo";

// /robots.txt: os buscadores leem as páginas públicas e ficam fora da área do pesquisador e da API.
// O link do participante (/r/...) não entra aqui de propósito: o buscador precisa abrir a página para ver o
// noindex dela, senão poderia listar o endereço de um estudo que alguém publicou
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/estudos", "/conta", "/administracao", "/notificacoes", "/api/"],
    },
    sitemap: new URL("/sitemap.xml", URL_DO_SITE).toString(),
  };
}
