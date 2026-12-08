import { z } from "zod";
import { m } from "@/traducao/nucleo";
import { textoDoCampo } from "./formulario";
import { email } from "./validacao-conta";

const DIA = /^\d{4}-\d{2}-\d{2}$/;

export const MAXIMO_VERSOES = 6;

export type CampoEstudo =
  | "titulo"
  | "produtoAvaliado"
  | "objetivo"
  | "responsavelNome"
  | "responsavelEmail"
  | "instituicao"
  | "riscos"
  | "beneficios"
  | "comiteEtica"
  | "dataInicio"
  | "dataFim"
  | "instrumento"
  | `versao-${number}`;

// Sugestões para um estudo novo: o pesquisador ajusta ao que o estudo dele de fato pede
export const RISCOS_SUGERIDOS = m("Os riscos são mínimos: responder pode cansar um pouco ou causar algum desconforto. Você pode parar a qualquer momento.");
export const BENEFICIOS_SUGERIDOS = m("Não há benefício direto para você. As respostas ajudam a melhorar o produto avaliado.");

const texto = (vazio: string, maximo: number, longo: string) => z.string().trim().min(1, vazio).max(maximo, longo);

const dadosEstudo = z
  .object({
    titulo: texto(m("Dê um título ao estudo."), 160, m("Use no máximo 160 caracteres no título.")),
    produtoAvaliado: texto(m("Diga qual produto será avaliado."), 120, m("Use no máximo 120 caracteres no produto.")),
    objetivo: texto(m("Escreva o objetivo. É o que o participante lê no termo."), 2000, m("Use no máximo 2000 caracteres no objetivo.")),
    responsavelNome: texto(m("Informe quem responde pela pesquisa."), 120, m("Use no máximo 120 caracteres no nome.")),
    responsavelEmail: email,
    instituicao: texto(m("Informe a instituição da pesquisa."), 160, m("Use no máximo 160 caracteres na instituição.")),
    riscos: texto(m("Descreva os riscos para o participante. Se forem mínimos, diga isso."), 1000, m("Use no máximo 1000 caracteres nos riscos.")),
    beneficios: texto(m("Descreva os benefícios. Se não houver benefício direto, diga isso."), 1000, m("Use no máximo 1000 caracteres nos benefícios.")),
    comiteEtica: z
      .string()
      .trim()
      .max(500, m("Use no máximo 500 caracteres no comitê de ética."))
      .transform((valor) => valor || null),
    dataInicio: z.string().regex(DIA, m("Informe a data de início.")),
    dataFim: z.string().regex(DIA, m("Informe a data de fim.")),
    coletarDemografia: z.boolean(),
    // UEQ-S (RF62): escolhido na criação; a ação recusa a troca depois da primeira resposta
    instrumento: z.enum(["UEQ", "UEQ_S"], { error: m("Escolha o questionário: UEQ completo ou UEQ-S.") }),
    // Conferido contra os 37 idiomas na ação (o módulo de idiomas não vai para o navegador)
    idioma: z.string(),
    versoes: z
      .array(z.object({ id: z.string(), nome: z.string().trim() }))
      .min(1)
      .max(MAXIMO_VERSOES),
  })
  .superRefine((estudo, ctx) => {
    if (DIA.test(estudo.dataInicio) && DIA.test(estudo.dataFim) && estudo.dataFim < estudo.dataInicio) {
      ctx.addIssue({ code: "custom", path: ["dataFim"], message: m("A data de fim vem antes da de início. Confira as duas.") });
    }
    estudo.versoes.forEach((versao, posicao) => {
      const erro = erroNoNomeDaVersao(versao.nome, estudo.versoes.slice(0, posicao).map((anterior) => anterior.nome));
      if (erro) ctx.addIssue({ code: "custom", path: [`versao-${posicao + 1}`], message: erro });
    });
  });

// A mesma regra no formulário do estudo e no "Renomear" da página do estudo. outros: os nomes das
// demais versões, para não repetir (sem diferenciar maiúsculas)
export function erroNoNomeDaVersao(nome: string, outros: readonly string[]): string | null {
  if (!nome) return m("Dê um nome à versão ou remova.");
  if (nome.length > 80) return m("Use no máximo 80 caracteres no nome da versão.");
  if (outros.some((outro) => outro.trim().toLowerCase() === nome.toLowerCase())) {
    return m("Já existe outra versão com esse nome. Use nomes diferentes.");
  }
  return null;
}

export type DadosEstudo = z.infer<typeof dadosEstudo>;

// Cada versão chega como um par versaoId / versaoNome, na ordem em que aparece no formulário
export function lerFormularioEstudo(dados: FormData) {
  const ids = dados.getAll("versaoId").map(String);
  const nomes = dados.getAll("versaoNome").map(String);
  return dadosEstudo.safeParse({
    titulo: textoDoCampo(dados, "titulo"),
    produtoAvaliado: textoDoCampo(dados, "produtoAvaliado"),
    objetivo: textoDoCampo(dados, "objetivo"),
    responsavelNome: textoDoCampo(dados, "responsavelNome"),
    responsavelEmail: textoDoCampo(dados, "responsavelEmail"),
    instituicao: textoDoCampo(dados, "instituicao"),
    riscos: textoDoCampo(dados, "riscos"),
    beneficios: textoDoCampo(dados, "beneficios"),
    comiteEtica: textoDoCampo(dados, "comiteEtica"),
    dataInicio: textoDoCampo(dados, "dataInicio"),
    dataFim: textoDoCampo(dados, "dataFim"),
    coletarDemografia: dados.get("coletarDemografia") === "sim",
    instrumento: textoDoCampo(dados, "instrumento"),
    idioma: textoDoCampo(dados, "idioma"),
    versoes: nomes.map((nome, posicao) => ({ id: ids[posicao] ?? "", nome })),
  });
}
