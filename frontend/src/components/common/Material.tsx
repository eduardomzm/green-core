import { tipoMaterial } from "../../utils/materiales";

const COLOR = { pet: "bg-pet", lata: "bg-lata", carton: "bg-carton" };

/** Color de cada material. Los que agregue un administrador usan un tono neutro. */
const colorMaterial = (nombre?: string | null) => {
  const tipo = tipoMaterial(nombre);
  return tipo ? COLOR[tipo] : "bg-gray-400";
};

/** Nombre del material con su color, igual que en los botes. */
export default function Material({ nombre, className = "" }: { nombre?: string | null; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 font-medium ${className}`}>
      <span aria-hidden="true" className={`size-3 shrink-0 rounded-sm ${colorMaterial(nombre)}`} />
      {nombre || "Cualquier material"}
    </span>
  );
}
