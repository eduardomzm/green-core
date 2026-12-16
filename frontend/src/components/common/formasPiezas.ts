import type { MaterialId } from "./Materiales";

/**
 * Piezas dibujadas con la línea redondeada del logotipo, en un lienzo de 120 × 200.
 * "tope" es la altura a la que la pieza se considera llena.
 */
export const FORMAS: Record<MaterialId, { cuerpo: string; detalle: string; tope: number }> = {
  pet: {
    cuerpo: "M48 30C48 54 18 58 18 90V172Q18 190 36 190H84Q102 190 102 172V90C102 58 72 54 72 30",
    detalle: "M44 10H76M48 10V30M72 10V30M18 106H102M18 150H102",
    tope: 34,
  },
  lata: {
    cuerpo: "M28 34Q16 40 16 54V162Q16 176 28 182L32 190H88L92 182Q104 176 104 162V54Q104 40 92 34Z",
    detalle: "M32 14H88L92 34H28ZM16 134L104 90",
    tope: 36,
  },
  carton: {
    cuerpo: "M10 88H110V180Q110 190 100 190H20Q10 190 10 180Z",
    detalle: "M10 88L28 58H92L110 88M60 58V120",
    tope: 90,
  },
};
