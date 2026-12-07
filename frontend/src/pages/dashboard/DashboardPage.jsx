import { Link } from "react-router-dom";
import AppLayout from "../../components/layout/AppLayout";
import { useAuth } from "../../hooks/useAuth";

export default function DashboardPage() {
  const { usuario } = useAuth();
  const rol = usuario?.rol;
  const nombre = usuario?.persona?.nombres || usuario?.nombre_usuario || "Usuario";

  return (
    <AppLayout>
      <div className="re-pagina" style={{ padding: 8 }}>
        <span className="re-etiqueta">Panel principal</span>
        <h1 style={{ margin: "8px 0 4px" }}>Hola, {nombre}</h1>
        <p style={{ marginTop: 0, opacity: 0.8 }}>
          Acceso rápido a los módulos disponibles: Usuarios, Brigadas e Incidentes.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginTop: 20 }}>
          <Link to="/incidentes" className="re-kpi" style={{ textDecoration: "none", color: "inherit" }}>
            <span><strong>Incidentes</strong><small>Mapa, avisos, despacho e informes</small></span>
          </Link>

          {(rol === "ADMINISTRADOR" || rol === "OPERADOR" || rol === "BOMBERO") && (
            <Link to="/brigadas" className="re-kpi" style={{ textDecoration: "none", color: "inherit" }}>
              <span><strong>Brigadas</strong><small>Gestión y consulta de brigadas</small></span>
            </Link>
          )}

          {rol === "ADMINISTRADOR" && (
            <Link to="/usuarios" className="re-kpi" style={{ textDecoration: "none", color: "inherit" }}>
              <span><strong>Usuarios</strong><small>Administración de cuentas y roles</small></span>
            </Link>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
