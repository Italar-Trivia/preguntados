import { rutaPublica } from '../lib/rutaPublica'
interface BrandProps {
  /** Acción al tocar el logo (volver al inicio sin recargar la página). */
  onHome?: () => void
}

export function Brand({ onHome }: BrandProps) {
  return (
    <button
      type="button"
      onClick={onHome}
      aria-label="Preguntados, ir al inicio"
      className="group flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg text-left"
    >
      <img
        src={rutaPublica('/logo-icon.svg')}
        alt=""
        className="h-10 w-auto drop-shadow-[0_6px_14px_rgba(0,0,0,0.5)] sm:h-12"
        width={48}
        height={48}
      />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.55rem] font-black uppercase leading-none tracking-[0.04em] text-chalk sm:text-[1.9rem]">
          Preguntados
        </span>
        <span className="text-[0.58rem] font-bold uppercase leading-none tracking-[0.32em] text-led sm:text-[0.65rem]">
          Trivia del campo
        </span>
      </span>
    </button>
  )
}
