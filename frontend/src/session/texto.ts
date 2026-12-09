/** Normaliza espacios: "  juan   carlos " → "juan carlos". */
export function limpiarTexto(valor: string): string {
  return valor.trim().replace(/\s+/g, ' ')
}
