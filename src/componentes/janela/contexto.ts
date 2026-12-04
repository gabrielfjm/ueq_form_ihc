import { createContext } from "react";

// Verdadeiro dentro de uma janela modal. Lá o aviso fica no próprio corpo da janela: o resto da página
// está inerte e atrás do fundo escurecido, então um aviso flutuante não seria visto nem anunciado
export const DentroDaJanela = createContext(false);
