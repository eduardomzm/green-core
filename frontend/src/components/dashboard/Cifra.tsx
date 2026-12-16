import type { ReactNode } from "react";

interface CifraProps {
  titulo: string;
  valor: number;
  /** Lo que sigue al número, por ejemplo "de 120" */
  resto?: ReactNode;
  /** La cifra principal de la página va en grande; solo una por pantalla */
  principal?: boolean;
  children?: ReactNode;
}

export default function Cifra({ titulo, valor, resto, principal = false, children }: CifraProps) {
  return (
    <section>
      <h2 className="text-gray-600">{titulo}</h2>
      <p
        className={
          principal
            ? "mt-1 text-7xl leading-none font-medium tracking-[-0.04em] md:text-8xl"
            : "mt-1 text-4xl font-medium tracking-tight"
        }
      >
        {valor.toLocaleString("es-MX")}
        {resto && <span className="text-lg font-normal tracking-normal text-gray-600"> {resto}</span>}
      </p>
      {children}
    </section>
  );
}
