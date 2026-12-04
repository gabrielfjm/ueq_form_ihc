import type { Metadata } from "next";
import { PilhaDeAvisos } from "@/componentes/avisos/PilhaDeAvisos";
import { infoIdioma, textosDoIdioma } from "@/idiomas";
import { idiomaDoParticipante } from "@/lib/participacao";
import { classesDasFontes } from "../../fontes";
import "../../globals.css";

// O link de um estudo é de quem foi convidado a responder: fica fora dos buscadores, mesmo se alguém publicar o link
export const metadata: Metadata = { robots: { index: false, follow: false } };

// Layout raiz do link do participante: <html lang> e dir seguem o idioma escolhido (WCAG 3.1.1).
// Trocar de idioma grava um cookie numa Server Action, e isso já faz o Next renderizar de novo o layout
export default async function LayoutParticipante({
  children,
  params,
}: Readonly<{ children: React.ReactNode; params: Promise<{ slug: string }> }>) {
  const idioma = infoIdioma(await idiomaDoParticipante((await params).slug));
  return (
    <html lang={idioma.lang} dir={idioma.direcao} className={classesDasFontes}>
      <body>
        <a href="#conteudo" className="pular-conteudo">
          {textosDoIdioma(idioma.codigo).pularConteudo}
        </a>
        {children}
        <PilhaDeAvisos />
      </body>
    </html>
  );
}
