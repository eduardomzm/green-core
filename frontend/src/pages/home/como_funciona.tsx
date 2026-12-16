import { Pieza } from "../../components/common/Materiales";

const PASOS = [
  {
    titulo: "Lleva tus piezas",
    texto: "Junta botellas PET, latas o cartón y llévalas a los puntos de acopio de la universidad.",
  },
  {
    titulo: "Registra tu aporte",
    texto: "Un operador de Green Core cuenta tus piezas y las registra a tu nombre en el sistema.",
  },
  {
    titulo: "Sube en el ranking",
    texto: "Tus piezas suman a tu historial, a tu grupo y a tu carrera. El ranking decide a los ganadores.",
  },
];

/** Ejemplo ilustrativo de la tabla de posiciones. */
const EJEMPLO = [
  { puesto: 1, carrera: "Biotecnología", piezas: 486, ancho: "100%" },
  { puesto: 2, carrera: "Software", piezas: 451, ancho: "93%" },
  { puesto: 3, carrera: "Administración", piezas: 372, ancho: "77%" },
];

export default function ComoFunciona() {
  return (
    <section id="funciona" className="bg-gray-50 px-5 py-20 md:px-8 md:py-28">
      <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        <div>
          <h2 className="text-4xl leading-tight font-bold tracking-tight md:text-5xl">
            Del bote al ranking en tres pasos
          </h2>
          <ol className="mt-10 space-y-8">
            {PASOS.map((p, i) => (
              <li key={p.titulo} className="flex gap-5">
                <span
                  aria-hidden="true"
                  className="grid size-11 shrink-0 place-items-center rounded-full bg-primary font-display text-xl font-bold text-white"
                >
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-2xl font-bold">{p.titulo}</h3>
                  <p className="mt-1 max-w-[48ch] text-lg text-gray-600">{p.texto}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <figure className="reveal self-center">
          <div className="overflow-hidden rounded-3xl bg-forest p-6 text-white md:p-8">
            <p className="font-display text-xl font-bold">Ranking de carreras</p>
            <ol className="mt-6 space-y-5">
              {EJEMPLO.map((e) => (
                <li key={e.carrera}>
                  <div className="flex items-baseline gap-3">
                    <span className="w-5 font-display text-xl font-bold text-sun">{e.puesto}</span>
                    <span className="text-lg font-medium">{e.carrera}</span>
                    <span className="ml-auto tabular-nums text-white/80">{e.piezas} piezas</span>
                  </div>
                  <div className="mt-2 ml-8 h-2 rounded-full bg-white/15">
                    <div
                      className={`h-full rounded-full ${e.puesto === 1 ? "bg-sun" : "bg-green-300"}`}
                      style={{ width: e.ancho }}
                    />
                  </div>
                </li>
              ))}
            </ol>
            <svg viewBox="0 0 320 84" className="mt-8 h-20 w-full" aria-hidden="true">
              <g transform="translate(40 2)"><Pieza material="pet" /></g>
              <g transform="translate(130 4)"><Pieza material="lata" /></g>
              <g transform="translate(214 0)"><Pieza material="carton" /></g>
            </svg>
          </div>
          <figcaption className="mt-3 text-sm text-gray-500">Ejemplo de la tabla de posiciones.</figcaption>
        </figure>
      </div>
    </section>
  );
}
