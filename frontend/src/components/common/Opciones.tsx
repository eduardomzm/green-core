interface OpcionesProps<T extends string> {
  label: string;
  opciones: { valor: T; texto: string }[];
  valor: T;
  onChange: (valor: T) => void;
}

/** Grupo de botones para elegir una sola vista. */
export default function Opciones<T extends string>({ label, opciones, valor, onChange }: OpcionesProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex w-fit max-w-full flex-wrap gap-1 rounded-2xl bg-gray-200 p-1">
      {opciones.map((o) => (
        <button
          key={o.valor}
          type="button"
          aria-pressed={valor === o.valor}
          onClick={() => onChange(o.valor)}
          className={`min-h-10 rounded-xl px-2.5 text-[0.9375rem] font-semibold transition-colors sm:px-4 sm:text-base ${
            valor === o.valor ? "bg-white text-gray-900 shadow-sm" : "text-gray-700 hover:bg-gray-100"
          }`}
        >
          {o.texto}
        </button>
      ))}
    </div>
  );
}
