interface ProgresoProps {
  /** 0 a 100. Los valores mayores se muestran como barra llena. */
  valor: number;
  label: string;
  /** Clases de color de la barra y de su fondo */
  barra?: string;
  fondo?: string;
}

export default function Progreso({ valor, label, barra = "bg-primary", fondo = "bg-gray-100" }: ProgresoProps) {
  const ancho = Math.max(0, Math.min(100, valor || 0));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(ancho)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`h-3 overflow-hidden rounded-full ${fondo}`}
    >
      <div className={`bar-grow h-full rounded-full ${barra}`} style={{ width: `${ancho}%` }} />
    </div>
  );
}
