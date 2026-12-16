import { useId } from "react";
import { LETRAS, LINEA, SIMBOLO } from "./trazosLogo";

interface LogoProps {
  className?: string;
  /** "horizontal" para barras, "completo" para el logo tal como fue diseñado */
  variante?: "horizontal" | "completo" | "simbolo";
  /** Una sola tinta, para fondos oscuros */
  claro?: boolean;
}

/** La altura se define con className (por ejemplo, "h-9"). */
export default function Logo({ className = "h-9", variante = "horizontal", claro = false }: LogoProps) {
  const id = useId();
  const verde = claro ? "#fff" : `url(#${id})`;
  const marino = claro ? "#fff" : "#07384a";

  const degradado = !claro && (
    <defs>
      {/* Verdes del logo original, de izquierda a derecha */}
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="850" y1="0" x2="5150" y2="0">
        <stop offset="0" stopColor="#1f8660" />
        <stop offset="1" stopColor="#50a647" />
      </linearGradient>
    </defs>
  );
  const simbolo = <g fill={verde}>{SIMBOLO.map((d) => <path key={d.slice(0, 12)} d={d} />)}</g>;
  const letras = <g fill={marino}>{LETRAS.map((d) => <path key={d.slice(0, 12)} d={d} />)}</g>;

  if (variante === "horizontal") {
    return (
      <svg viewBox="0 0 1190 372" role="img" aria-label="Green Core" className={`w-auto shrink-0 ${className}`}>
        {degradado}
        <g transform="translate(-82 513) scale(0.1 -0.1)">{simbolo}</g>
        <g transform="translate(423 310) scale(0.135 -0.135)">{letras}</g>
      </svg>
    );
  }

  return (
    <svg
      viewBox={variante === "simbolo" ? "78 28 442 366" : "30 28 545 496"}
      role="img"
      aria-label="Green Core"
      className={`w-auto shrink-0 ${className}`}
    >
      {degradado}
      <g transform="translate(0 546) scale(0.1 -0.1)">
        {simbolo}
        {variante === "completo" && (
          <>
            {letras}
            <path d={LINEA} fill={claro ? "#fff" : "#2a8a68"} />
          </>
        )}
      </g>
    </svg>
  );
}
