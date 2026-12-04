// Só os códigos dos 37 idiomas, sem os textos: o proxy roda em toda requisição e não precisa carregar o resto.
// O teste de src/idiomas confere que esta lista é a mesma dos textos
export const CODIGOS_IDIOMA = [
  "pt", "en", "es", "de", "fr", "it", "nl", "da", "sv", "nb", "fi", "et", "pl", "cs", "sk", "sl", "hr", "bs", "hu",
  "bg", "ru", "el", "tr", "ar", "he", "fa", "hi", "mr", "bn", "ta", "kn", "th", "ms", "id", "zh", "ja", "ko",
] as const;

// /?idioma=de abre a página em alemão. É o endereço de cada idioma para os buscadores, que não guardam cookie
export const PARAMETRO_IDIOMA = "idioma";

// O proxy passa o idioma do endereço para as páginas por este cabeçalho
export const CABECALHO_IDIOMA = "x-idioma-do-endereco";

export function ehCodigoIdioma(valor: unknown): valor is (typeof CODIGOS_IDIOMA)[number] {
  return typeof valor === "string" && (CODIGOS_IDIOMA as readonly string[]).includes(valor);
}
