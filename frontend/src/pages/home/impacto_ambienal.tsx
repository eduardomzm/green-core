const DATOS = [
  { cifra: "7 millones", detalle: "de toneladas de plástico se generan al año en México" },
  { cifra: "44%", detalle: "de los residuos reciclables realmente se recicla" },
  { cifra: "450 años", detalle: "tarda una botella en degradarse" },
];

const MATERIALES = [
  { nombre: "Botellas PET", porcentaje: 55, barra: "bg-pet" },
  { nombre: "Cartón", porcentaje: 30, barra: "bg-carton" },
  { nombre: "Aluminio", porcentaje: 15, barra: "bg-lata" },
];

export default function ImpactoAmbiental() {
  return (
    <section id="impacto" className="px-5 py-20 md:px-8 md:py-28">
      <div className="mx-auto max-w-7xl">
        <h2 className="max-w-[18ch] text-4xl leading-tight font-bold tracking-tight md:text-5xl">
          Lo que tiramos en México
        </h2>

        <dl className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {DATOS.map((d) => (
            <div key={d.cifra} className="reveal flex flex-col-reverse justify-end border-t-2 border-forest pt-5">
              <dt className="mt-2 max-w-[28ch] text-lg text-gray-600">{d.detalle}</dt>
              <dd className="font-display text-5xl font-bold tracking-tight text-forest lg:text-6xl">{d.cifra}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-20 grid gap-10 md:grid-cols-[1fr_1.4fr] md:gap-16">
          <div>
            <h3 className="text-2xl font-bold">Qué se recicla más</h3>
            <p className="mt-3 max-w-[40ch] text-lg text-gray-600">
              Una botella, una lata o una caja parecen poco. Juntas hacen un campus más
              limpio y responsable.
            </p>
          </div>
          <dl className="space-y-5">
            {MATERIALES.map((m) => (
              <div key={m.nombre}>
                <div className="mb-2 flex justify-between text-lg font-semibold">
                  <dt>{m.nombre}</dt>
                  <dd className="tabular-nums">{m.porcentaje}%</dd>
                </div>
                <div className="h-5 overflow-hidden rounded-md bg-gray-100" aria-hidden="true">
                  <div className={`h-full rounded-md ${m.barra}`} style={{ width: `${m.porcentaje}%` }} />
                </div>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
