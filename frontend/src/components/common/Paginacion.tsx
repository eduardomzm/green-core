interface PaginacionProps {
  page: number;
  total: number;
  haySiguiente: boolean;
  onChange: (page: number) => void;
  porPagina?: number;
}

export default function Paginacion({ page, total, haySiguiente, onChange, porPagina = 10 }: PaginacionProps) {
  if (total <= porPagina) return null;

  return (
    <nav aria-label="Páginas" className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 px-6 py-4">
      <p className="text-gray-600" aria-live="polite">
        Página {page} de {Math.ceil(total / porPagina)} ({total} en total)
      </p>
      <div className="flex gap-3">
        <button type="button" disabled={page === 1} onClick={() => onChange(page - 1)} className="btn btn-outline">Anterior</button>
        <button type="button" disabled={!haySiguiente} onClick={() => onChange(page + 1)} className="btn btn-outline">Siguiente</button>
      </div>
    </nav>
  );
}
