import * as LucideIcons from "lucide-react";
import Material from "./Material";

interface Medalla {
  id: number;
  categoria?: string;
  mes_obtenida: string;
  medalla: { posicion?: number | null; icono_lucide: string; descripcion?: string };
}

const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

const formatMonth = (mes: string) => {
  if (!mes?.includes("-")) return mes;
  const [year, month] = mes.split("-");
  return `${MESES[parseInt(month) - 1]} ${year}`;
};

// Oro, plata y bronce, con texto legible sobre cada uno
const METAL: Record<number, string> = {
  1: "bg-sun text-forest-deep",
  2: "bg-gray-300 text-gray-900",
  3: "bg-[#a65a24] text-white",
};

const Icono = ({ name }: { name: string }) => {
  const Componente = (LucideIcons as any)[name] ?? LucideIcons.Award;
  return <Componente className="size-8" aria-hidden="true" />;
};

export default function Medallas({
  medallas,
  vacio,
  onSelect,
}: {
  medallas?: Medalla[] | null;
  vacio: string;
  onSelect?: () => void;
}) {
  if (!medallas?.length) return <p className="mt-3 max-w-[50ch] text-gray-600">{vacio}</p>;

  return (
    <ul className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-4">
      {medallas.map((m) => {
        const categoria = m.categoria?.replace("Material: ", "") || "Global";
        const esGlobal = categoria.toLowerCase().includes("global");
        const contenido = (
          <>
            <span className={`grid size-16 place-items-center rounded-full ${METAL[m.medalla.posicion ?? 0] ?? "bg-green-100 text-primary"}`}>
              <Icono name={m.medalla.icono_lucide} />
            </span>
            <span className="mt-3 font-display text-xl font-bold">
              {m.medalla.posicion ? `Lugar ${m.medalla.posicion}` : "Logro"}
            </span>
            {esGlobal ? <span className="font-medium">Ranking general</span> : <Material nombre={categoria} />}
            <span className="text-sm text-gray-600">{formatMonth(m.mes_obtenida)}</span>
          </>
        );
        const clase = "flex h-full w-full flex-col items-center rounded-2xl bg-gray-50 p-4 text-center";
        return (
          <li key={m.id} title={m.medalla.descripcion}>
            {onSelect ? (
              <button type="button" onClick={onSelect} className={`${clase} transition-colors hover:bg-gray-100`}>{contenido}</button>
            ) : (
              <div className={clase}>{contenido}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
