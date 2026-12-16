import { useId, type SVGProps } from "react";
import type { MaterialId } from "./Materiales";
import { FORMAS } from "./formasPiezas";

interface PiezaLineaProps extends SVGProps<SVGSVGElement> {
  material: MaterialId;
  /** Qué tan llena está, de 0 a 100 */
  lleno?: number;
}

/** Botella, lata o caja con el trazo del logotipo. Sin role es decorativa. */
export default function PiezaLinea({ material, lleno = 0, className = "h-56", ...props }: PiezaLineaProps) {
  const id = useId();
  const forma = FORMAS[material];
  const alto = ((190 - forma.tope) * lleno) / 100;

  return (
    <svg viewBox="0 0 120 200" className={`w-auto shrink-0 ${className}`} aria-hidden={props.role ? undefined : true} {...props}>
      <defs>
        <clipPath id={`${id}c`}><path d={forma.cuerpo} /></clipPath>
        <linearGradient id={`${id}l`} gradientUnits="userSpaceOnUse" x1="10" y1="0" x2="110" y2="0">
          <stop offset="0" stopColor="#1f8660" />
          <stop offset="1" stopColor="#50a647" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        <rect className="llenado" x="0" y={190 - alto} width="120" height={alto} fill="#b5dcab" />
      </g>
      <g fill="none" stroke={`url(#${id}l)`} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
        <path d={forma.cuerpo} />
        <path d={forma.detalle} />
      </g>
    </svg>
  );
}
