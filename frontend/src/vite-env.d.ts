/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string
  /** PIN del panel de administración (en .env.local). Sin PIN, el admin queda deshabilitado. */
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
