const DATOS = [
  { cifra: "7 millones", detalle: "de toneladas de plástico se generan al año en México" },
  { cifra: "44%", detalle: "de los residuos reciclables realmente se recicla" },
  { cifra: "450 años", detalle: "tarda una botella en degradarse" },
];

const MATERIALES = [
  { nombre: "Botellas PET", porcentaje: 55 },
  { nombre: "Cartón", porcentaje: 30 },
  { nombre: "Aluminio", porcentaje: 15 },
];

export default function ImpactoAmbiental() {
  return (
    <section id="impacto" className="border-t border-gray-200 px-5 py-20 md:px-8 md:py-28">
      <div className="mx-auto max-w-7xl">
        <h2 className="max-w-[18ch] text-3xl leading-tight tracking-tight md:text-5xl md:leading-[1.1]">Lo que tiramos en México</h2>

        <dl className="mt-10 border-t border-gray-200 md:mt-14">
          {DATOS.map((d) => (
            <div key={d.cifra} className="grid items-baseline gap-x-12 border-b border-gray-200 py-6 md:grid-cols-[1.1fr_1fr] md:py-8">
              <dt className="order-2 text-lg text-gray-600 md:text-xl">{d.detalle}</dt>
              <dd className="text-4xl font-medium tracking-[-0.03em] md:text-6xl">{d.cifra}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-20 grid gap-10 md:grid-cols-[1.1fr_1fr] md:gap-12">
          <div>
            <h3 className="text-2xl">Qué se recicla más</h3>
            <p className="mt-3 max-w-[38ch] text-lg text-gray-600">
              Una botella, una lata o una caja parecen poco. Juntas hacen un campus más
              limpio y responsable.
            </p>
          </div>
          <dl className="space-y-6">
            {MATERIALES.map((m) => (
              <div key={m.nombre}>
                <div className="mb-2 flex justify-between text-lg">
                  <dt>{m.nombre}</dt>
                  <dd className="font-semibold tabular-nums">{m.porcentaje}%</dd>
                </div>
                <div className="h-2.5 rounded-full bg-gray-100" aria-hidden="true">
                  <div className="h-full rounded-full bg-[#2f9456]" style={{ width: `${m.porcentaje}%` }} />
                </div>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
