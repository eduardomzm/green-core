interface LogoProps {
  className?: string;
  /** Solo el símbolo, sin el nombre */
  soloSimbolo?: boolean;
}

/** Brote del logotipo de Green Core. Toma el color del texto que lo rodea. */
export default function Logo({ className = "", soloSimbolo = false }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        viewBox="0 0 48 42"
        className="h-[1.35em] w-auto shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden={soloSimbolo ? undefined : true}
        role={soloSimbolo ? "img" : undefined}
        aria-label={soloSimbolo ? "Green Core" : undefined}
      >
        <path d="M4 8c11-2 27-2 29 12 1 8-6 13-13 13C9 33 4 21 4 8Z" />
        <path d="M13 17c8 6 20 5 25 22" />
        <path d="M45 3c-9 1-14 8-11 15 2 4 7 4 9 0 2-5 0-9 2-15Z" />
        <path d="M40 11c-3 5-5 14-2 28" />
      </svg>
      {!soloSimbolo && (
        <span className="font-display font-bold leading-none tracking-tight">Green Core</span>
      )}
    </span>
  );
}
