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
      <div className="mx-auto grid max-w-7xl *:min-w-0 gap-16 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
        <div>
          <h2 className="max-w-[18ch] text-3xl leading-tight tracking-tight md:text-5xl md:leading-[1.1]">Del bote al ranking en tres pasos</h2>
          <ol className="mt-12 space-y-10">
            {PASOS.map((p, i) => (
              <li key={p.titulo} className="grid grid-cols-[3rem_1fr]">
                <span aria-hidden="true" className="text-4xl leading-8 font-medium text-primary">{i + 1}</span>
                <div>
                  <h3 className="text-xl leading-8 font-semibold!">{p.titulo}</h3>
                  <p className="mt-1 max-w-[46ch] text-lg text-gray-600">{p.texto}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <figure className="self-end">
          <p className="text-gray-600">Ranking de carreras</p>
          <ol className="mt-3 border-t border-gray-300">
            {EJEMPLO.map((e) => (
              <li key={e.carrera} className="border-b border-gray-300 py-5">
                <div className="flex items-baseline gap-2 sm:gap-4">
                  <span className={`w-8 font-medium ${e.puesto === 1 ? "text-5xl" : "text-2xl"}`}>{e.puesto}</span>
                  <span className={e.puesto === 1 ? "text-xl font-medium sm:text-2xl" : "text-lg"}>{e.carrera}</span>
                  <span className="ml-auto text-right text-gray-600 sm:whitespace-nowrap tabular-nums">{e.piezas} piezas</span>
                </div>
                <div className="mt-3 h-2.5 rounded-full bg-gray-200" aria-hidden="true">
                  <div
                    className={`h-full rounded-full ${e.puesto === 1 ? "bg-[#2f9456]" : "bg-gray-300"}`}
                    style={{ width: e.ancho }}
                  />
                </div>
              </li>
            ))}
          </ol>
          <figcaption className="mt-3 text-sm text-gray-600">Ejemplo de la tabla de posiciones</figcaption>
        </figure>
      </div>
    </section>
  );
}
