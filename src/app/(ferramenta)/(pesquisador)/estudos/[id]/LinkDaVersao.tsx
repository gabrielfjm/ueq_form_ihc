"use client";

import { Pencil } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import { useAnunciar } from "@/componentes/Avisos";
import { BotaoEnvio } from "@/componentes/formulario/BotaoEnvio";
import formulario from "@/componentes/formulario/formulario.module.css";
import { useT } from "@/traducao/cliente";
import { renomearVersao } from "../acoes";
import { LinkPublico } from "./LinkPublico";
import estilos from "./pagina-estudo.module.css";

type Propriedades = {
  estudoId: string;
  versaoId: string;
  posicao: number;
  // nome como foi gravado (é o que se edita) e como aparece no idioma da interface
  nome: string;
  nomeExibido: string;
  endereco: string;
  podeRenomear: boolean;
};

// Cada versão tem o próprio link: quem abre responde aquela versão. O nome pode mudar a qualquer
// momento, sem sair da página; o link continua o mesmo
export function LinkDaVersao({ estudoId, versaoId, posicao, nome, nomeExibido, endereco, podeRenomear }: Propriedades) {
  const t = useT();
  const anunciar = useAnunciar();
  const [editando, setEditando] = useState(false);
  const [valor, setValor] = useState(nome);
  const [erro, setErro] = useState("");
  const [enviando, iniciar] = useTransition();
  const campo = useRef<HTMLInputElement>(null);
  const botaoRenomear = useRef<HTMLButtonElement>(null);
  // Ao abrir, o foco vai para o campo; ao fechar, volta para "Renomear"
  const focarDepois = useRef<"campo" | "botao" | null>(null);
  const id = `versao-${versaoId}`;

  useEffect(() => {
    if (focarDepois.current === "campo") campo.current?.select();
    if (focarDepois.current === "botao") botaoRenomear.current?.focus();
    focarDepois.current = null;
  }, [editando]);

  function abrir() {
    setValor(nome);
    setErro("");
    focarDepois.current = "campo";
    setEditando(true);
  }

  function fechar() {
    focarDepois.current = "botao";
    setEditando(false);
  }

  function salvar(evento: React.FormEvent) {
    evento.preventDefault();
    if (enviando) return;
    iniciar(async () => {
      const resultado = await renomearVersao(estudoId, versaoId, valor);
      if (resultado.erro) {
        setErro(resultado.erro);
        campo.current?.focus();
        return;
      }
      anunciar(resultado.sucesso ?? "");
      fechar();
    });
  }

  return (
    <li className={estilos.versaoLink}>
      {editando ? (
        <form className={estilos.renomear} onSubmit={salvar} noValidate>
          <label htmlFor={`${id}-nome`} className={formulario.rotulo}>
            {t("Nome da versão {v}", { v: posicao })}
          </label>
          <div className={estilos.renomearLinha}>
            <input
              ref={campo}
              id={`${id}-nome`}
              type="text"
              className={formulario.campo}
              value={valor}
              maxLength={80}
              onChange={(evento) => setValor(evento.target.value)}
              onKeyDown={(evento) => {
                if (evento.key === "Escape") fechar();
              }}
              aria-invalid={erro ? true : undefined}
              aria-describedby={erro ? `${id}-erro` : undefined}
            />
            <BotaoEnvio enviando={enviando} textoEnviando={t("Salvando…")} className={`${formulario.botao} ${formulario.primario}`}>
              {t("Salvar nome")}
            </BotaoEnvio>
            <button type="button" className={formulario.botaoTexto} onClick={fechar}>
              {t("Cancelar")}
            </button>
          </div>
          {erro && (
            <p id={`${id}-erro`} className={formulario.erro}>
              {erro}
            </p>
          )}
        </form>
      ) : (
        <div className={estilos.versaoCabecalho}>
          <h3 id={id} className={estilos.versaoNome}>
            <span className={estilos.versaoNumero}>{t("Versão {v}", { v: posicao })}</span> {nomeExibido}
          </h3>
          {podeRenomear && (
            <button ref={botaoRenomear} type="button" className={formulario.botaoTexto} onClick={abrir} aria-describedby={id}>
              <Pencil size={16} strokeWidth={1.5} aria-hidden="true" />
              <span>{t("Renomear")}</span>
            </button>
          )}
        </div>
      )}
      <LinkPublico endereco={endereco} descritoPor={id} />
    </li>
  );
}
