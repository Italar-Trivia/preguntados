/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL del proyecto de Supabase (ranking compartido). Sin ella, el ranking es local. */
  readonly VITE_SUPABASE_URL?: string
  /** Clave pública (anon / publishable) de Supabase. Es pública por diseño. */
  readonly VITE_SUPABASE_ANON_KEY?: string
  /**
   * PIN del admin SOLO para el modo local (sin Supabase). Con Supabase el PIN
   * se valida en la base de datos y no viaja en el JavaScript.
   */
  readonly VITE_ADMIN_PIN?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare module '@fontsource-variable/big-shoulders-display'
declare module '@fontsource/barlow/400.css'
declare module '@fontsource/barlow/500.css'
declare module '@fontsource/barlow/600.css'
declare module '@fontsource/barlow/700.css'
