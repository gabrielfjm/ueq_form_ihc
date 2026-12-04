import type { Metadata } from "next";
import { infoIdioma } from "@/idiomas";
import { DESCRICAO_DA_FERRAMENTA, PALAVRAS_CHAVE } from "@/lib/textos-de-busca";
import { URL_DO_SITE } from "@/lib/seo";
import { PilhaDeAvisos } from "@/componentes/avisos/PilhaDeAvisos";
import { ProvedorEspera } from "@/componentes/espera/AvisoEspera";
import { ProvedorTraducao } from "@/traducao/cliente";
import { dicionarioDoCliente, idiomaExibido, tradutor } from "@/traducao/servidor";
import { classesDasFontes } from "../fontes";
import "../globals.css";

// O que os buscadores mostram, no idioma da página. As páginas públicas completam com o endereço de cada
// idioma (src/lib/seo.ts). GOOGLE_SITE_VERIFICATION é o código do Google Search Console, que prova que o site é nosso
export async function generateMetadata(): Promise<Metadata> {
  const t = await tradutor();
  const verificacao = process.env.GOOGLE_SITE_VERIFICATION?.trim();
  return {
    metadataBase: URL_DO_SITE,
    title: t("Ferramenta UEQ"),
    applicationName: t("Ferramenta UEQ"),
    description: t(DESCRICAO_DA_FERRAMENTA),
    keywords: t(PALAVRAS_CHAVE),
    ...(verificacao ? { verification: { google: verificacao } } : {}),
  };
}

// Layout raiz da ferramenta do pesquisador, no idioma da conta (Minha conta › Idioma); antes de entrar,
// no último escolhido neste navegador. O aviso de espera cobre toda a ferramenta (páginas, downloads e envios). O link do participante (/r/...) tem o seu próprio layout raiz,
// porque o idioma dele é o escolhido por quem responde. O <html lang> e a direção acompanham (WCAG 3.1.1)
export default async function LayoutFerramenta({ children }: Readonly<{ children: React.ReactNode }>) {
  const [t, { idioma, dicionario }, exibido] = await Promise.all([tradutor(), dicionarioDoCliente(), idiomaExibido()]);
  const info = infoIdioma(exibido);
  return (
    <html lang={info.lang} dir={info.direcao} className={classesDasFontes}>
      <body>
        <a href="#conteudo" className="pular-conteudo">
          {t("Pular para o conteúdo")}
        </a>
        <ProvedorTraducao idioma={idioma} lang={info.lang} dicionario={dicionario}>
          <ProvedorEspera>{children}</ProvedorEspera>
        </ProvedorTraducao>
        <PilhaDeAvisos />
      </body>
    </html>
  );
}
