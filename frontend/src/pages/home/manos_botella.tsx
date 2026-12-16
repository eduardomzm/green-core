import { FORMAS } from "../../components/common/formasPiezas";
import { SIMBOLO } from "../../components/common/trazosLogo";

/** Las manos del logotipo sosteniendo una botella en lugar de la planta. */
export default function ManosBotella({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="76 -52 446 478" className={className} role="img" aria-label="Las dos manos del logotipo de Green Core sostienen una botella con un brote en la etiqueta">
      <defs>
        {/* Mismo degradado del logo, en las coordenadas de sus trazos */}
        <linearGradient id="manos-logo" gradientUnits="userSpaceOnUse" x1="850" y1="0" x2="5150" y2="0">
          <stop offset="0" stopColor="#1f8660" />
          <stop offset="1" stopColor="#50a647" />
        </linearGradient>
        <clipPath id="manos-botella"><path d={FORMAS.pet.cuerpo} /></clipPath>
      </defs>
      <g transform="translate(0 546) scale(0.1 -0.1)" fill="url(#manos-logo)">
        {SIMBOLO.slice(1).map((d) => <path key={d.slice(0, 12)} d={d} />)}
      </g>
      <g transform="translate(185 -58) scale(1.9)">
        <g clipPath="url(#manos-botella)">
          <rect className="llenado" y="78" width="120" height="112" fill="#b5dcab" />
          <rect x="10" y="106" width="100" height="44" fill="#fff" />
        </g>
        <g fill="none" stroke="#2c8f58" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
          <path d={FORMAS.pet.cuerpo} />
          <path d={FORMAS.pet.detalle} />
          <path strokeWidth="6" d="M60 139C60 129 55 122 44 119M60 131C62 124 68 119 77 118" />
        </g>
      </g>
    </svg>
  );
}
