import { Bote, Pieza, type MaterialId } from "./Materiales";

const BOTES: { material: MaterialId; x: number; pieza: [number, number, number] }[] = [
  { material: "pet", x: 500, pieza: [540, 376, 14] },
  { material: "lata", x: 660, pieza: [694, 352, -12] },
  { material: "carton", x: 820, pieza: [848, 380, 8] },
];

const EDIFICIOS = [
  { x: 92, y: 250, w: 130, h: 300, cols: 3, filas: 6, muro: "#a9cfc6", techo: "#7fb3a7" },
  { x: 236, y: 330, w: 170, h: 220, cols: 4, filas: 4, muro: "#bcdcd3", techo: "#8fc0b4" },
  { x: 1030, y: 300, w: 190, h: 250, cols: 4, filas: 5, muro: "#bcdcd3", techo: "#8fc0b4" },
  { x: 1234, y: 224, w: 116, h: 326, cols: 2, filas: 7, muro: "#a9cfc6", techo: "#7fb3a7" },
];

const ARBOLES = [
  { x: 40, y: 540, s: 1.15 },
  { x: 430, y: 520, s: 0.9 },
  { x: 985, y: 520, s: 1 },
  { x: 1395, y: 545, s: 1.25 },
];

/**
 * El campus de Green Core con sus tres botes. No dibuja el cielo: toma el fondo
 * del contenedor, así puede recortarse a cualquier proporción.
 */
export default function CampusScene({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1440 700"
      preserveAspectRatio="xMidYMax slice"
      className={`overflow-visible ${className}`}
      aria-hidden="true"
    >
      <g fill="#fff">
        <path opacity="0.9" d="M30 130a34 34 0 0 1 60-22 46 46 0 0 1 86 8 30 30 0 0 1 8 59H160a23 23 0 0 1-10-45Z" />
        <path opacity="0.75" d="M1290 96a28 28 0 0 1 50-18 38 38 0 0 1 70 7 25 25 0 0 1 7 48h-118a19 19 0 0 1-9-37Z" />
      </g>

      {EDIFICIOS.map((e) => (
        <g key={e.x}>
          <rect x={e.x} y={e.y} width={e.w} height={e.h} fill={e.muro} />
          <rect x={e.x - 5} y={e.y - 10} width={e.w + 10} height="14" rx="3" fill={e.techo} />
          {Array.from({ length: e.filas * e.cols }, (_, i) => {
            const paso = e.w / e.cols;
            return (
              <rect
                key={i}
                x={e.x + (i % e.cols) * paso + paso / 2 - 9}
                y={e.y + 22 + Math.floor(i / e.cols) * 42}
                width="18"
                height="24"
                rx="2"
                fill="#eef8f6"
              />
            );
          })}
        </g>
      ))}

      <path d="M0 548c260-70 520-92 760-84s480 34 680 96v140H0Z" fill="#4fa873" />
      <path d="M0 606c300-66 560-82 800-72s440 34 640 78v88H0Z" fill="#2f8a59" />

      {ARBOLES.map((a) => (
        <g key={a.x} transform={`translate(${a.x} ${a.y}) scale(${a.s})`}>
          <rect x="-5" y="-30" width="10" height="64" rx="3" fill="#6b4c34" />
          <circle cx="0" cy="-66" r="46" fill="#1f7a4c" />
          <circle cx="-16" cy="-78" r="24" fill="#35965f" />
        </g>
      ))}

      {BOTES.map(({ material, x, pieza: [px, py, giro] }, i) => (
        <g key={material}>
          <ellipse cx={x + 62} cy="634" rx="66" ry="9" fill="#14211c" opacity="0.18" />
          <g className="campus-pieza" style={{ animationDelay: `${300 + i * 180}ms` }}>
            <g transform={`translate(${px} ${py}) rotate(${giro} 25 40)`}>
              <Pieza material={material} />
            </g>
          </g>
          <g transform={`translate(${x} 472)`}>
            <Bote material={material} />
          </g>
        </g>
      ))}
    </svg>
  );
}
