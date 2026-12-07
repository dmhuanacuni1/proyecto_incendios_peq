import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useAuth } from "./AuthContext";
import * as estacionesService from "../services/estacionesService";

const VigiaContext = createContext(null);

const ROLES_LECTORES = ["ADMINISTRADOR", "OPERADOR", "BOMBERO"];

/** Quita la entrada virtual "Sin asignar" que agrega el backend al consultar. */
function soloEstaciones(lista) {
  if (!Array.isArray(lista)) return [];
  return lista.filter((estacion) => !estacion.sin_asignar && estacion.id_estacion != null);
}

export function VigiaProvider({ children }) {
  const { usuario } = useAuth();
  const puedeConsultar = ROLES_LECTORES.includes(usuario?.rol);

  const [busqueda, setBusqueda] = useState("");
  const [sidebarAbierto, setSidebarAbierto] = useState(false);
  const [colapsado, setColapsado] = useState(false);

  const [estaciones, setEstaciones] = useState([]);
  const [cargandoEstaciones, setCargandoEstaciones] = useState(false);
  const [errorEstaciones, setErrorEstaciones] = useState("");
  const [idEstacionSeleccionada, setIdEstacionSeleccionada] = useState(null);
  const [idIncidenteAsignacion, setIdIncidenteAsignacion] = useState(null);

  const cargarEstaciones = useCallback(async () => {
    if (!puedeConsultar) {
      setEstaciones([]);
      setErrorEstaciones("");
      setCargandoEstaciones(false);
      return [];
    }

    setCargandoEstaciones(true);
    setErrorEstaciones("");
    try {
      // El consultar trae unidades, recursos e incidentes de cada estación;
      // el listado simple solo devuelve los datos de la estación.
      const lista = await estacionesService.consultar("", true);
      const normalizadas = soloEstaciones(lista);
      setEstaciones(normalizadas);
      return normalizadas;
    } catch (err) {
      setErrorEstaciones(err.message || "No se pudieron cargar las estaciones.");
      return [];
    } finally {
      setCargandoEstaciones(false);
    }
  }, [puedeConsultar]);

  useEffect(() => {
    cargarEstaciones();
  }, [cargarEstaciones]);

  const estacionSeleccionada = useMemo(() => {
    if (idEstacionSeleccionada == null) return null;
    return (
      estaciones.find(
        (estacion) =>
          Number(estacion.id_estacion) === Number(idEstacionSeleccionada)
      ) || null
    );
  }, [estaciones, idEstacionSeleccionada]);

  const abrirEstacion = useCallback((idEstacion, opciones = {}) => {
    setIdEstacionSeleccionada(idEstacion != null ? Number(idEstacion) : null);
    setIdIncidenteAsignacion(
      opciones.idIncidente ?? opciones.idIncidenteAsignacion ?? null
    );
  }, []);

  const cerrarEstacion = useCallback(() => {
    setIdEstacionSeleccionada(null);
    setIdIncidenteAsignacion(null);
  }, []);

  const editarEstacion = useCallback(
    async (idEstacion, datos) => {
      try {
        const respuesta = await estacionesService.actualizar(idEstacion, datos);
        await cargarEstaciones();
        return {
          ok: true,
          mensaje:
            respuesta?.mensaje || "Estación actualizada correctamente.",
          estacion: respuesta?.estacion,
        };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    },
    [cargarEstaciones]
  );

  const cambiarEstadoEstacion = useCallback(
    async (idEstacion, estado, datos = {}) => {
      try {
        const respuesta = await estacionesService.cambiarEstadoEstacion(
          idEstacion,
          estado,
          datos
        );
        await cargarEstaciones();
        return {
          ok: true,
          mensaje:
            respuesta?.mensaje || "Estado de la estación actualizado.",
          estacion: respuesta?.estacion,
        };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    },
    [cargarEstaciones]
  );

  const cambiarEstadoUnidad = useCallback(
    async (idUnidad, estado, motivo = "") => {
      try {
        const respuesta = await estacionesService.cambiarEstado(
          "unidad",
          idUnidad,
          estado,
          motivo
        );
        await cargarEstaciones();
        return { ok: true, mensaje: respuesta?.mensaje, registro: respuesta?.registro };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    },
    [cargarEstaciones]
  );

  const ajustarRecurso = useCallback(
    async (idEstacion, idCatalogo, delta, motivo = "") => {
      try {
        const respuesta = await estacionesService.ajustarStock(
          idEstacion,
          idCatalogo,
          delta,
          motivo
        );
        await cargarEstaciones();
        return { ok: true, ...respuesta };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    },
    [cargarEstaciones]
  );

  const valor = useMemo(
    () => ({
      busqueda,
      setBusqueda,
      sidebarAbierto,
      setSidebarAbierto,
      colapsado,
      setColapsado,

      estaciones,
      cargandoEstaciones,
      errorEstaciones,
      cargarEstaciones,

      estacionSeleccionada,
      idIncidenteAsignacion,
      abrirEstacion,
      cerrarEstacion,
      editarEstacion,
      cambiarEstadoEstacion,
      cambiarEstadoUnidad,
      ajustarRecurso,
    }),
    [
      busqueda,
      sidebarAbierto,
      colapsado,
      estaciones,
      cargandoEstaciones,
      errorEstaciones,
      cargarEstaciones,
      estacionSeleccionada,
      idIncidenteAsignacion,
      abrirEstacion,
      cerrarEstacion,
      editarEstacion,
      cambiarEstadoEstacion,
      cambiarEstadoUnidad,
      ajustarRecurso,
    ]
  );

  return <VigiaContext.Provider value={valor}>{children}</VigiaContext.Provider>;
}

export function useVigia() {
  const contexto = useContext(VigiaContext);
  if (!contexto) throw new Error("useVigia debe usarse dentro de VigiaProvider");
  return contexto;
}
