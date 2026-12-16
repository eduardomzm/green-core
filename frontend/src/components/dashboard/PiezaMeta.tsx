import { tipoMaterial } from "../../utils/materiales";
import PiezaLinea from "../common/PiezaLinea";

interface PiezaMetaProps {
  /** 0 a 100 */
  porcentaje: number;
  /** Nombre del material: decide si se dibuja una botella, una lata o una caja */
  material?: string | null;
  label: string;
  className?: string;
}

/** Avance de una meta: la pieza se llena conforme se juntan los materiales. */
export default function PiezaMeta({ porcentaje, material, label, className }: PiezaMetaProps) {
  const avance = Math.max(0, Math.min(100, porcentaje || 0));
  return (
    <PiezaLinea
      material={tipoMaterial(material) ?? "pet"}
      lleno={avance}
      className={className}
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(avance)}
      aria-valuemin={0}
      aria-valuemax={100}
    />
  );
}
