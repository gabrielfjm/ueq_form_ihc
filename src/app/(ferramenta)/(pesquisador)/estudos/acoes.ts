"use server";

import type { Route } from "next";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { banco } from "@/lib/banco";
import { estudoDoPesquisador, gerarSlugPublico } from "@/lib/estudos";
import { errosPorCampo, textoDoCampo, type EstadoFormulario } from "@/lib/formulario";
import { diaDoCampo } from "@/lib/periodo";
import { exigirPesquisador } from "@/lib/sessao";
import { AVISOS_DE_STATUS } from "@/lib/status-estudo";
import { ehIdioma } from "@/idiomas";
import { erroNoNomeDaVersao, lerFormularioEstudo, type CampoEstudo } from "@/lib/validacao-estudo";
import { equipeDoEstudo, notificar, notificarAlteracao } from "@/lib/notificacoes";
import { m } from "@/traducao/nucleo";
import { tradutor } from "@/traducao/servidor";

export async function criarEstudo(
  anterior: EstadoFormulario<CampoEstudo>,
  dados: FormData,
): Promise<EstadoFormulario<CampoEstudo>> {
  const pesquisador = await exigirPesquisador();
  const envio = anterior.envio + 1;
  const validacao = lerFormularioEstudo(dados);
  if (!validacao.success) return { envio, erros: errosPorCampo(validacao.error) };

  const { versoes, dataInicio, dataFim, idioma, ...estudo } = validacao.data;
  const slugPublico = await gerarSlugPublico();
  const criado = await banco.estudo.create({
    data: {
      ...estudo,
      idioma: ehIdioma(idioma) ? idioma : pesquisador.idioma,
      pesquisadorId: pesquisador.id,
      dataInicio: diaDoCampo(dataInicio),
      dataFim: diaDoCampo(dataFim),
      slugPublico,
      // A primeira versão usa o link do estudo; as outras ganham o delas no banco
      versoes: {
        create: versoes.map((versao, posicao) => ({
          nome: versao.nome,
          ordem: posicao + 1,
          ...(posicao === 0 ? { slugPublico } : {}),
        })),
      },
    },
    select: { id: true },
  });
  redirect(`/estudos/${criado.id}?aviso=criado` as Route);
}

export async function salvarEstudo(
  estudoId: string,
  anterior: EstadoFormulario<CampoEstudo>,
  dados: FormData,
): Promise<EstadoFormulario<CampoEstudo>> {
  const t = await tradutor();
  const pesquisador = await exigirPesquisador();
  const atual = await estudoDoPesquisador(estudoId, pesquisador, "editar");
  const envio = anterior.envio + 1;
  const validacao = lerFormularioEstudo(dados);
  if (!validacao.success) return { envio, erros: errosPorCampo(validacao.error) };

  const { versoes, dataInicio, dataFim, idioma, ...estudo } = validacao.data;
  const mantidas = new Set(versoes.map((versao) => versao.id).filter(Boolean));
  const removidas = atual.versoes.filter((versao) => !mantidas.has(versao.id));

  // prompts/04-estudos.md: versão que já tem respostas não pode sair (o formulário já esconde o botão)
  // O questionário não muda depois da primeira resposta: o estudo misturaria respostas do UEQ e do UEQ-S
  const totalDeRespostas = atual.versoes.reduce((soma, versao) => soma + versao._count.participacoes, 0);
  if (totalDeRespostas > 0 && estudo.instrumento !== atual.instrumento) {
    return {
      envio,
      erros: { instrumento: { mensagem: t("O estudo já tem respostas, então o questionário não pode mais mudar. Para usar o outro, crie um estudo novo.") } },
    };
  }
  const comRespostas = removidas.find((versao) => versao._count.participacoes > 0);
  if (comRespostas) {
    return { envio, erroGeral: t("A versão \"{nome}\" já tem respostas e não pode ser removida.", { nome: comRespostas.nome }) };
  }
  const idsDoEstudo = new Set(atual.versoes.map((versao) => versao.id));
  if ([...mantidas].some((id) => !idsDoEstudo.has(id))) {
    return { envio, erroGeral: t("Uma das versões não é deste estudo. Recarregue a página e tente de novo.") };
  }

  await banco.$transaction([
    banco.versao.deleteMany({ where: { id: { in: removidas.map((versao) => versao.id) } } }),
    // ordem é única por estudo: move tudo para negativo antes de renumerar, para não colidir no meio
    banco.versao.updateMany({ where: { estudoId }, data: { ordem: { multiply: -1 } } }),
    ...versoes.map((versao, posicao) =>
      versao.id
        ? banco.versao.update({ where: { id: versao.id }, data: { nome: versao.nome, ordem: posicao + 1 } })
        : banco.versao.create({ data: { estudoId, nome: versao.nome, ordem: posicao + 1 } }),
    ),
    banco.estudo.update({
      where: { id: estudoId },
      data: {
        ...estudo,
        idioma: ehIdioma(idioma) ? idioma : atual.idioma,
        dataInicio: diaDoCampo(dataInicio),
        dataFim: diaDoCampo(dataFim),
      },
    }),
  ]);
  await notificarAlteracao(estudoId, pesquisador, (titulo, t) => t("editou os dados de “{titulo}”.", { titulo }));
  redirect(`/estudos/${estudoId}?aviso=salvo` as Route);
}

// "Renomear" da página do estudo: troca só o nome, em qualquer estado da coleta. O link da versão não muda
export async function renomearVersao(
  estudoId: string,
  versaoId: string,
  nome: string,
): Promise<{ sucesso?: string; erro?: string }> {
  const t = await tradutor();
  const pesquisador = await exigirPesquisador();
  const estudo = await estudoDoPesquisador(estudoId, pesquisador, "editar");
  const versao = estudo.versoes.find((atual) => atual.id === versaoId);
  if (!versao) return { erro: t("Uma das versões não é deste estudo. Recarregue a página e tente de novo.") };

  const novo = nome.trim();
  if (!novo) return { erro: t("Dê um nome à versão.") };
  const erro = erroNoNomeDaVersao(novo, estudo.versoes.filter((outra) => outra.id !== versaoId).map((outra) => outra.nome));
  if (erro) return { erro: t(erro) };
  if (novo === versao.nome) return { sucesso: t("O nome continua o mesmo.") };

  await banco.versao.update({ where: { id: versaoId }, data: { nome: novo } });
  await notificarAlteracao(estudoId, pesquisador, (titulo, t) => t("renomeou uma versão de “{titulo}”.", { titulo }));
  revalidatePath(`/estudos/${estudoId}`);
  return { sucesso: t("Versão renomeada para “{nome}”.", { nome: novo }) };
}

const TRANSICOES = {
  abrir: { de: ["RASCUNHO"], para: "ABERTO", aviso: AVISOS_DE_STATUS.ABERTO, feito: m("abriu a coleta de “{titulo}”.") },
  encerrar: { de: ["ABERTO"], para: "ENCERRADO", aviso: AVISOS_DE_STATUS.ENCERRADO, feito: m("encerrou a coleta de “{titulo}”.") },
  reabrir: { de: ["ENCERRADO"], para: "ABERTO", aviso: AVISOS_DE_STATUS.REABERTO, feito: m("reabriu a coleta de “{titulo}”.") },
} as const;

export async function alterarColeta(
  estudoId: string,
  acao: keyof typeof TRANSICOES,
): Promise<{ sucesso?: string; erro?: string }> {
  const t = await tradutor();
  const pesquisador = await exigirPesquisador();
  const estudo = await estudoDoPesquisador(estudoId, pesquisador, "editar");
  const transicao = TRANSICOES[acao];
  if (!(transicao.de as readonly string[]).includes(estudo.status)) {
    return { erro: t("O estado do estudo mudou em outra aba. Recarregue a página para ver o atual.") };
  }
  await banco.estudo.update({ where: { id: estudoId }, data: { status: transicao.para } });
  await notificarAlteracao(estudoId, pesquisador, (titulo, t) => t(transicao.feito, { titulo }));
  revalidatePath(`/estudos/${estudoId}`);
  return { sucesso: t(transicao.aviso) };
}

export async function excluirEstudo(
  estudoId: string,
  anterior: EstadoFormulario<"confirmacao">,
  dados: FormData,
): Promise<EstadoFormulario<"confirmacao">> {
  const t = await tradutor();
  const pesquisador = await exigirPesquisador();
  const estudo = await estudoDoPesquisador(estudoId, pesquisador, "gerenciar");
  const envio = anterior.envio + 1;
  const confirmacao = textoDoCampo(dados, "confirmacao").trim().toLowerCase();

  if (!confirmacao) return { envio, erros: { confirmacao: { mensagem: t("Digite o título do estudo para confirmar.") } } };
  if (confirmacao !== estudo.titulo.trim().toLowerCase()) {
    return { envio, erros: { confirmacao: { mensagem: t("O texto não é igual ao título do estudo. Nada foi excluído.") } } };
  }

  // Avisa a equipe antes de apagar: depois a notificação fica sem estudo, só com o texto
  const equipe = await equipeDoEstudo(estudoId);
  if (equipe) {
    await notificar(equipe.ids, pesquisador.id, {
      tipo: "ALTERACAO",
      texto: (t) => t("{nome} excluiu o estudo “{titulo}”, com as versões e as respostas.", { nome: pesquisador.nome, titulo: equipe.titulo }),
      link: "/estudos",
    });
  }
  // Cascata do schema: versões, participações e respostas vão junto
  await banco.estudo.delete({ where: { id: estudoId } });
  redirect("/estudos?aviso=excluido");
}
