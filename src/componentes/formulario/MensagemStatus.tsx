"use client";

import { CircleAlert, CircleCheckBig, X } from "lucide-react";
import { useContext, useEffect, useRef, useState } from "react";
import { empilharAviso } from "@/componentes/avisos/pilha";
import { DentroDaJanela } from "@/componentes/janela/contexto";
import { useT } from "@/traducao/cliente";
import estilos from "./formulario.module.css";

type Propriedades = {
  mensagem?: string | null;
  // muda a cada ação concluída: a mesma mensagem duas vezes seguidas também vira um aviso novo
  vez?: number;
  // deu errado: outra cor e outro ícone, para não parecer confirmação
  erro?: boolean;
};

// O resultado de uma ação. Na página, vira um aviso flutuante no canto inferior (PilhaDeAvisos), que
// aparece mesmo quando a ação foi lá embaixo numa página longa. Dentro de uma janela modal, fica no
// corpo da janela, numa região role="status" que já existia antes da mensagem (WCAG 4.1.3)
export function MensagemStatus({ mensagem, vez, erro = false }: Propriedades) {
  const t = useT();
  const naJanela = useContext(DentroDaJanela);
  const chave = `${vez ?? 0}:${mensagem ?? ""}`;
  const [fechada, setFechada] = useState<string | null>(null);
  const empilhada = useRef<string | null>(null);

  // O aviso que veio pelo endereço some dele depois de mostrado: recarregar não confirma de novo
  useEffect(() => {
    if (!mensagem) return;
    const url = new URL(window.location.href);
    if (!url.searchParams.has("aviso")) return;
    url.searchParams.delete("aviso");
    window.history.replaceState(window.history.state, "", url);
  }, [mensagem]);

  // Cada mensagem nova entra uma vez na pilha (o modo estrito do React roda o efeito duas vezes)
  useEffect(() => {
    if (naJanela || !mensagem || empilhada.current === chave) return;
    empilhada.current = chave;
    empilharAviso({ mensagem: t(mensagem), erro, rotuloFechar: t("Fechar") });
  }, [naJanela, mensagem, chave, erro, t]);

  if (!naJanela) return null;

  const Icone = erro ? CircleAlert : CircleCheckBig;
  return (
    <div role="status" className={estilos.regiaoStatus}>
      {mensagem && fechada !== chave && (
        <p key={vez} className={erro ? `${estilos.status} ${estilos.statusErro}` : estilos.status}>
          <Icone size={18} strokeWidth={1.5} aria-hidden="true" className={estilos.icone} />
          <span className={estilos.statusTexto}>{t(mensagem)}</span>
          <button type="button" className={estilos.statusFechar} aria-label={t("Fechar")} onClick={() => setFechada(chave)}>
            <X size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </p>
      )}
    </div>
  );
}
