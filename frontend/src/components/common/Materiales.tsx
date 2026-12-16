/**
 * Ilustraciones de los tres materiales que acepta Green Core y sus botes.
 * Son grupos SVG para poder colocarlos dentro de cualquier escena.
 */
export type MaterialId = "pet" | "lata" | "carton";

const COLORES: Record<MaterialId, { cuerpo: string; tapa: string; franja: string; texto: string; nombre: string }> = {
  pet: { cuerpo: "#2f7fd1", tapa: "#1f62a8", franja: "#5a9fe3", texto: "#ffffff", nombre: "PET" },
  lata: { cuerpo: "#d9503a", tapa: "#ad3a27", franja: "#e97462", texto: "#ffffff", nombre: "LATAS" },
  carton: { cuerpo: "#e5a21f", tapa: "#bb7f0c", franja: "#f2bd52", texto: "#3a2600", nombre: "CARTÓN" },
};

/** Bote de 120 × 160, con el origen en la esquina superior izquierda. */
export const Bote = ({ material }: { material: MaterialId }) => {
  const c = COLORES[material];
  return (
    <g>
      <path d="M12 30h96l-8 122a8 8 0 0 1-8 8H28a8 8 0 0 1-8-8Z" fill={c.cuerpo} />
      <path d="M12 30h22l5 130H28a8 8 0 0 1-8-8Z" fill={c.franja} />
      <rect x="2" y="14" width="116" height="20" rx="8" fill={c.tapa} />
      <rect x="34" y="20" width="52" height="7" rx="3.5" fill="#14211c" opacity="0.45" />
      <text
        x="64"
        y="104"
        textAnchor="middle"
        fontSize="17"
        fontWeight="700"
        fill={c.texto}
        fontFamily="'Bricolage Grotesque Variable', sans-serif"
      >
        {c.nombre}
      </text>
    </g>
  );
};

/** Pieza de unos 50 × 80 que corresponde a cada bote. */
export const Pieza = ({ material }: { material: MaterialId }) => {
  if (material === "pet") {
    return (
      <g>
        <rect x="18" y="0" width="14" height="9" rx="2.5" fill="#1f62a8" />
        <path d="M19 9h12v7c0 5 9 8 9 17v39a7 7 0 0 1-7 7H17a7 7 0 0 1-7-7V33c0-9 9-12 9-17Z" fill="#b9dcf7" />
        <path d="M10 40h30v18H10Z" fill="#2f7fd1" />
        <path d="M16 30c1-5 5-6 6-11" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" />
      </g>
    );
  }
  if (material === "lata") {
    return (
      <g>
        <path d="M11 8h28l4 8v48l-4 8H11l-4-8V16Z" fill="#d9503a" />
        <path d="M11 8h28l4 8H7Z" fill="#c9d3d0" />
        <path d="M7 64h36l-4 8H11Z" fill="#aab7b2" />
        <path d="M7 46 43 28v14L7 60Z" fill="#fff" opacity="0.85" />
        <rect x="20" y="5" width="10" height="4" rx="2" fill="#8a9994" />
      </g>
    );
  }
  return (
    <g>
      <path d="M0 26 34 14l34 12-34 13Z" fill="#f0c67c" />
      <path d="M0 26l34 13v38L0 63Z" fill="#d89a3a" />
      <path d="M68 26 34 39v38l34-14Z" fill="#c2842a" />
      <path d="m15 20 34 13v12l-8 3V36L8 23Z" fill="#fbe6bd" />
    </g>
  );
};
