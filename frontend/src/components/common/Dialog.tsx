import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";

interface DialogProps {
  /** Si el componente ya se monta condicionalmente, puede omitirse */
  open?: boolean;
  onClose: () => void;
  /** Nombre accesible: texto directo o id del encabezado visible */
  label?: string;
  labelledBy?: string;
  /** "drawer" es el panel lateral del menú móvil */
  variant?: "dialog" | "drawer";
  className?: string;
  children: ReactNode;
}

const estaFuera = (e: PointerEvent, dialog: HTMLDialogElement) => {
  const r = dialog.getBoundingClientRect();
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
};

/**
 * Ventana modal sobre <dialog> nativo: el navegador se encarga de bloquear el
 * resto de la página, contener el foco y cerrar con Esc.
 */
export default function Dialog({
  open = true,
  onClose,
  label,
  labelledBy,
  variant = "dialog",
  className = "",
  children,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const presionadoFuera = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // Al desmontarse abierto, el navegador no devuelve el foco por sí solo.
  useEffect(() => {
    const dialog = ref.current;
    const previo = document.activeElement;
    const anterior = previo instanceof HTMLElement && !dialog?.contains(previo) ? previo : null;
    return () => {
      queueMicrotask(() => {
        if (dialog && !dialog.isConnected && anterior?.isConnected) anterior.focus();
      });
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      aria-labelledby={labelledBy}
      className={`${variant} ${className}`}
      onClose={(e) => {
        if (e.target === ref.current && open) onClose();
      }}
      // Cerrar al hacer clic fuera. Se exige presionar y soltar fuera para que
      // arrastrar una selección de texto hasta el fondo no cierre la ventana.
      onPointerDown={(e) => {
        presionadoFuera.current = estaFuera(e, e.currentTarget);
      }}
      onPointerUp={(e) => {
        if (presionadoFuera.current && estaFuera(e, e.currentTarget)) e.currentTarget.close();
      }}
    >
      {children}
    </dialog>
  );
}
