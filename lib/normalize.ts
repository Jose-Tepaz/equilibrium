const MAPA_TILDES: Record<string, string> = {
  á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u',
  Á: 'a', É: 'e', Í: 'i', Ó: 'o', Ú: 'u',
  ñ: 'n', Ñ: 'n',
};

/** Misma regla que el sitio original: minúsculas y sin tildes ni ñ. */
export function convertirAMinusculasSinTildes(texto: string): string {
  return texto.toLowerCase().replace(/[áéíóúÁÉÍÓÚñÑ]/g, (match) => MAPA_TILDES[match]);
}
