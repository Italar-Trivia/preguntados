import type { ReactNode } from 'react'
import { Brand } from './Brand'
import { CampoBackdrop } from './CampoBackdrop'

interface AppShellProps {
  children: ReactNode
  /** Botones a la derecha del encabezado. */
  actions?: ReactNode
  /** Acción del logo: vuelve al inicio sin recargar la página. */
  onHome?: () => void
}

export function AppShell({ children, actions, onHome }: AppShellProps) {
  return (
    <div className="campo">
      <CampoBackdrop />

      <header className="relative z-10 mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-4 pb-1 pt-4 sm:px-6 sm:pt-5">
        <Brand onHome={onHome} />
        {actions}
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-4 pb-4 pt-2 sm:px-6 sm:pb-6">
        {children}
      </main>

      <footer className="relative z-10 mx-auto w-full max-w-5xl px-4 pb-3 text-center text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-muted/70 sm:px-6 sm:pb-4">
        Preguntados · Trivia del campo
      </footer>
    </div>
  )
}
