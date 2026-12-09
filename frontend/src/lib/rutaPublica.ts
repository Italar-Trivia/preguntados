/**
 * Convierte una ruta de /public (por ejemplo '/logo.svg') en la URL real,
 * respetando la carpeta base donde se publica la app (en GitHub Pages es
 * '/<repositorio>/'; en desarrollo y Netlify es '/').
 */
export function rutaPublica(ruta: string): string {
  return `${import.meta.env.BASE_URL}${ruta.replace(/^\/+/, '')}`
}
