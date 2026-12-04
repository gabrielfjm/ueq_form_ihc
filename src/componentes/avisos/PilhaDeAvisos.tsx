"use client";

import { CircleAlert, CircleCheckBig, X } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type FocusEvent } from "react";
import { avisosAtuais, avisosNoServidor, ouvirAvisos, tirarAviso, type Aviso } from "./pilha";
import estilos from "./avisos.module.css";

// Tempo que a confirmação fica na tela. A barra no rodapé do aviso mostra quanto falta
export const DURACAO_AVISO = 5000;
// Igual à transição de saída em avisos.module.css: só tira da fila depois que a pilha acabou de descer
const SAIDA = 240;

// Avisos flutuantes no canto inferior da tela (à direita, ou à esquerda nos idiomas da direita para a
// esquerda). O mais novo entra em cima, e quando o de baixo some os outros descem para o lugar dele.
// A região role="status" fica sempre no DOM, para o leitor de tela anunciar cada aviso que entra
// (WCAG 4.1.3). A confirmação some sozinha em 5 s, mas o tempo para enquanto o mouse está sobre ela, o
// foco está nela ou a aba está escondida (WCAG 2.2.1). O erro fica até a pessoa fechar
export function PilhaDeAvisos() {
  const avisos = useSyncExternalStore(ouvirAvisos, avisosAtuais, avisosNoServidor);
  return (
    <div role="status" className={estilos.pilha} data-pilha-avisos>
      {avisos.map((aviso) => (
        <CartaoAviso key={aviso.id} aviso={aviso} />
      ))}
    </div>
  );
}

function CartaoAviso({ aviso }: { aviso: Aviso }) {
  const [saindo, setSaindo] = useState(false);
  const [pausado, setPausado] = useState(false);
  const pausas = useRef({ mouse: false, foco: false, aba: false });
  const restante = useRef(DURACAO_AVISO);

  function pausar(motivo: keyof typeof pausas.current, valor: boolean) {
    pausas.current[motivo] = valor;
    const { mouse, foco, aba } = pausas.current;
    setPausado(mouse || foco || aba);
  }

  useEffect(() => {
    const aoTrocarAba = () => pausar("aba", document.hidden);
    aoTrocarAba();
    document.addEventListener("visibilitychange", aoTrocarAba);
    return () => document.removeEventListener("visibilitychange", aoTrocarAba);
  }, []);

  // O relógio anda só enquanto nada pausou, e guarda quanto faltava a cada pausa
  useEffect(() => {
    if (aviso.erro || saindo || pausado) return;
    const inicio = Date.now();
    const relogio = setTimeout(() => setSaindo(true), restante.current);
    return () => {
      clearTimeout(relogio);
      restante.current -= Date.now() - inicio;
    };
  }, [aviso.erro, saindo, pausado]);

  useEffect(() => {
    if (!saindo) return;
    const fim = setTimeout(() => tirarAviso(aviso.id), SAIDA);
    return () => clearTimeout(fim);
  }, [saindo, aviso.id]);

  function aoSairFoco(evento: FocusEvent<HTMLDivElement>) {
    if (!evento.currentTarget.contains(evento.relatedTarget)) pausar("foco", false);
  }

  const Icone = aviso.erro ? CircleAlert : CircleCheckBig;
  return (
    <div className={estilos.item} data-saindo={saindo || undefined}>
      <div className={estilos.recorte}>
        <div className={estilos.folga}>
          <div
            className={aviso.erro ? `${estilos.cartao} ${estilos.erro}` : estilos.cartao}
            style={{ "--duracao": `${DURACAO_AVISO}ms` } as CSSProperties}
            data-pausado={pausado || undefined}
            onMouseEnter={() => pausar("mouse", true)}
            onMouseLeave={() => pausar("mouse", false)}
            onFocus={() => pausar("foco", true)}
            onBlur={aoSairFoco}
          >
            <Icone size={18} strokeWidth={1.5} aria-hidden="true" className={estilos.icone} />
            <p className={estilos.texto}>{aviso.mensagem}</p>
            <button type="button" className={estilos.fechar} aria-label={aviso.rotuloFechar} onClick={() => setSaindo(true)}>
              <X size={18} strokeWidth={1.5} aria-hidden="true" />
            </button>
            {!aviso.erro && <span className={estilos.tempo} aria-hidden="true" />}
          </div>
        </div>
      </div>
    </div>
  );
}
