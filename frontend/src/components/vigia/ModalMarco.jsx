import { useEffect } from "react";
import Icono from "../layout/IconosVigia";

/**
 * Marco común para las ventanas modales del módulo Vigía.
 * Cierra con Escape, con el botón superior o al pulsar el fondo.
 */
export default function ModalMarco({
  children,
  onCerrar,
  className = "",
  etiqueta = "Ventana",
}) {
  useEffect(() => {
    function alPresionarTecla(evento) {
      if (evento.key === "Escape") onCerrar?.();
    }

    const overflowPrevio = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", alPresionarTecla);

    return () => {
      document.body.style.overflow = overflowPrevio;
      document.removeEventListener("keydown", alPresionarTecla);
    };
  }, [onCerrar]);

  return (
    <div
      className="vg-modal-fondo"
      onMouseDown={(evento) =>
        evento.target === evento.currentTarget && onCerrar?.()
      }
    >
      <div
        className={`vg-modal ${className}`.trim()}
        role="dialog"
        aria-modal="true"
        aria-label={etiqueta}
      >
        <button
          type="button"
          className="vg-modal-cerrar"
          onClick={onCerrar}
          aria-label="Cerrar"
        >
          <Icono nombre="cerrar" tamano={18} />
        </button>
        {children}
      </div>
    </div>
  );
}
