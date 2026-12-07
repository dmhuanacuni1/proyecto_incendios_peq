import { createContext, useContext, useMemo, useState } from "react";

const VigiaContext = createContext(null);

export function VigiaProvider({ children }) {
  const [busqueda, setBusqueda] = useState("");
  const [sidebarAbierto, setSidebarAbierto] = useState(false);
  const [colapsado, setColapsado] = useState(false);

  const valor = useMemo(
    () => ({
      busqueda,
      setBusqueda,
      sidebarAbierto,
      setSidebarAbierto,
      colapsado,
      setColapsado,
      estaciones: [],
      cargandoEstaciones: false,
      errorEstaciones: "",
      estacionSeleccionada: null,
      idIncidenteAsignacion: null,
      abrirEstacion: () => {},
      cerrarEstacion: () => {},
      cargarEstaciones: async () => {},
      editarEstacion: async () => ({ ok: false }),
      cambiarEstadoEstacion: async () => ({ ok: false }),
      cambiarEstadoUnidad: () => {},
      ajustarRecurso: () => {},
      asignarIncidente: () => ({ ok: false }),
    }),
    [busqueda, sidebarAbierto, colapsado]
  );

  return <VigiaContext.Provider value={valor}>{children}</VigiaContext.Provider>;
}

export function useVigia() {
  const contexto = useContext(VigiaContext);
  if (!contexto) throw new Error("useVigia debe usarse dentro de VigiaProvider");
  return contexto;
}
