"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { MensagemStatus } from "./formulario/MensagemStatus";

const Anunciar = createContext<(mensagem: string, erro?: boolean) => void>(() => {});

// Qualquer ação dentro da página pode confirmar o resultado num aviso flutuante (PilhaDeAvisos),
// inclusive o aviso que veio pelo endereço depois de um redirecionamento (docs/ihc.md 4.2, WCAG 4.1.3)
export function Avisos({ inicial, children }: { inicial?: string | null; children: ReactNode }) {
  const [aviso, setAviso] = useState({ mensagem: inicial ?? "", erro: false, vez: 0 });

  function anunciar(mensagem: string, erro = false) {
    setAviso((atual) => ({ mensagem, erro, vez: atual.vez + 1 }));
  }

  return (
    <Anunciar.Provider value={anunciar}>
      <MensagemStatus mensagem={aviso.mensagem} erro={aviso.erro} vez={aviso.vez} />
      {children}
    </Anunciar.Provider>
  );
}

export function useAnunciar() {
  return useContext(Anunciar);
}
