// Fila dos avisos flutuantes. Fica fora do React para que qualquer componente (de qualquer página, e até
// de uma página que acabou de ser trocada por outra) consiga empilhar um aviso sem precisar de provedor

export type Aviso = {
  id: number;
  mensagem: string;
  erro: boolean;
  rotuloFechar: string;
};

// Mais do que isso some o mais antigo: a pilha não cobre a página
const MAXIMO = 4;

let avisos: Aviso[] = [];
let proximo = 1;
const ouvintes = new Set<() => void>();

function avisar() {
  for (const ouvinte of ouvintes) ouvinte();
}

export function empilharAviso(aviso: Omit<Aviso, "id">) {
  avisos = [...avisos, { ...aviso, id: proximo++ }].slice(-MAXIMO);
  avisar();
}

export function tirarAviso(id: number) {
  avisos = avisos.filter((aviso) => aviso.id !== id);
  avisar();
}

export function ouvirAvisos(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
  };
}

export function avisosAtuais() {
  return avisos;
}

const nenhum: Aviso[] = [];
export function avisosNoServidor() {
  return nenhum;
}
