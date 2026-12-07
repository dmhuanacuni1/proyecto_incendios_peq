import { useNavigate } from "react-router-dom";
import Icono from "./IconosVigia";
import { useVigia } from "../../context/VigiaContext";

const TITULOS = [
  ["/dashboard", "Panel principal"],
  ["/brigadas/nueva", "Nueva Brigada"],
  ["/brigadas/consultar", "Consulta de Brigadas"],
  ["/brigadas/incendios", "Incendios Asignados"],
  ["/brigadas", "Brigadas"],
  ["/recursos/unidades/nueva", "Registrar unidad o recurso"],
  ["/recursos/nueva", "Registrar estación"],
  ["/recursos/consultar", "Consulta de Recursos"],
  ["/recursos/inventario", "Inventario por recurso"],
  ["/recursos/unidades/nueva", "Alta de Unidad / Recurso"],
  ["/recursos/nueva", "Nueva Estación"],
  ["/recursos", "Recursos y Estaciones"],
  ["/usuarios", "Gestión de Usuarios"],
  ["/incidentes", "Incidentes"],
  ["/emergencia", "Reportar Incendio"],
  ["/reportes/atencion-estaciones", "Reporte de atención por estación"],
  ["/cuenta", "Mi cuenta"],
  ["/login", "Inicio de sesión"],
  ["/registro", "Crear cuenta"],
  ["/recuperar", "Recuperar contraseña"],
];

function tituloDeRuta(pathname) {
  const encontrada = TITULOS.find(
    ([ruta, _]) => pathname === ruta || pathname.startsWith(ruta + "/")
  );
  return encontrada ? encontrada[1] : "Vigía Territorial";
}

export default function VigiaHeader({ pathname, usuario }) {
  const navigate = useNavigate();
  const { setSidebarAbierto, busqueda, setBusqueda } = useVigia();
  const titulo = tituloDeRuta(pathname);
  const nombre = usuario?.persona?.nombres || usuario?.nombre_usuario || "Operador";
  const inicial = nombre.trim().charAt(0).toUpperCase() || "V";
  const enRecursos = pathname.startsWith("/recursos");

  return (
    <header className="vg-header">
      <div className="vg-header-izq">
        <button type="button" className="vg-icono-boton vg-menu-movil" onClick={() => setSidebarAbierto(true)} aria-label="Abrir menú">
          <Icono nombre="menu" tamano={20} />
        </button>
        <div className="vg-miga">
          <span className="vg-miga-icono"><Icono nombre="llama" tamano={18} /></span>
          <span className="vg-miga-texto">
            <strong>{titulo}</strong>
            <small>Usuarios, Brigadas e Incidentes</small>
          </span>
        </div>
      </div>

      <div className="vg-header-der">
        {enRecursos && (
          <label className="vg-buscar">
            <Icono nombre="buscar" tamano={16} />
            <input
              type="search"
              value={busqueda}
              onChange={(evento) => setBusqueda(evento.target.value)}
              placeholder="Buscar estación, unidad o recurso…"
              aria-label="Buscar estación, unidad o recurso"
            />
            {busqueda && (
              <button
                type="button"
                className="vg-buscar-limpiar"
                onClick={() => setBusqueda("")}
                aria-label="Limpiar búsqueda"
              >
                <Icono nombre="cerrar" tamano={14} />
              </button>
            )}
          </label>
        )}
        <button type="button" className="vg-icono-boton vg-campana" onClick={() => navigate("/cuenta")} aria-label="Mi cuenta">
          <span className="vg-avatar vg-avatar-boton">{inicial}</span>
        </button>
      </div>
    </header>
  );
}
