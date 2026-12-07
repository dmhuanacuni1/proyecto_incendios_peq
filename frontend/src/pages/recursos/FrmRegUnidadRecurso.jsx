import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Campo from "../../components/common/Campo";
import AppLayout from "../../components/layout/AppLayout";
import { useVigia } from "../../context/VigiaContext";
import * as estacionesService from "../../services/estacionesService";

const TIPOS_RECURSO = [
  { valor: "equipo", etiqueta: "Equipo" },
  { valor: "herramienta", etiqueta: "Herramienta" },
  { valor: "insumo", etiqueta: "Insumo" },
];

const VACIO = {
  categoria: "UNIDAD",
  id_estacion: "",
  motivo: "",
  descripcion: "",
  codigo: "",
  tipo: "",
  capacidad: "",
  id_catalogo: "",
  nombre_canonico: "",
  tipo_recurso: "equipo",
  unidad_medida: "",
  cantidad: "1",
};

export default function FrmRegUnidadRecurso() {
  const { estaciones, cargarEstaciones } = useVigia();
  const [parametros] = useSearchParams();
  const [form, setForm] = useState(() => ({
    ...VACIO,
    id_estacion: parametros.get("estacion") || "",
  }));
  const [catalogo, setCatalogo] = useState([]);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [guardando, setGuardando] = useState(false);

  const esUnidad = form.categoria === "UNIDAD";

  useEffect(() => {
    let activo = true;
    estacionesService
      .catalogoRecursos()
      .then((respuesta) => {
        if (!activo) return;
        setCatalogo(Array.isArray(respuesta?.catalogo) ? respuesta.catalogo : []);
      })
      .catch(() => {
        if (activo) setCatalogo([]);
      });
    return () => {
      activo = false;
    };
  }, []);

  const catalogoDelTipo = useMemo(
    () => catalogo.filter((item) => item.tipo_recurso === form.tipo_recurso),
    [catalogo, form.tipo_recurso]
  );

  function cambiar(evento) {
    const { name, value } = evento.target;
    setForm((actual) => ({
      ...actual,
      [name]: value,
      // Al cambiar de tipo de recurso, el catálogo elegido deja de aplicar.
      ...(name === "tipo_recurso" ? { id_catalogo: "" } : {}),
    }));
  }

  function nuevaCategoria(categoria) {
    setError("");
    setMensaje("");
    setForm((actual) => ({ ...actual, categoria }));
  }

  async function registrar(evento) {
    evento.preventDefault();
    setError("");
    setMensaje("");
    setGuardando(true);
    try {
      const datos = {
        categoria: form.categoria,
        id_estacion: form.id_estacion ? Number(form.id_estacion) : null,
        motivo: form.motivo || undefined,
        descripcion: form.descripcion || undefined,
      };

      if (esUnidad) {
        if (!form.codigo.trim()) throw new Error("Escribe el código de la unidad.");
        if (!form.tipo.trim()) throw new Error("Escribe el tipo de unidad (ej. cisterna).");
        datos.codigo = form.codigo.trim();
        datos.tipo = form.tipo.trim();
        if (form.capacidad) datos.capacidad = Number(form.capacidad);
      } else {
        const cantidad = Number(form.cantidad || 1);
        if (!Number.isFinite(cantidad) || cantidad < 1) {
          throw new Error("La cantidad debe ser un número mayor o igual a 1.");
        }
        datos.cantidad = cantidad;
        datos.tipo_recurso = form.tipo_recurso;
        if (form.id_catalogo === "__nuevo__") {
          if (!form.nombre_canonico.trim()) {
            throw new Error("Escribe el nombre del nuevo recurso.");
          }
          datos.nombre_canonico = form.nombre_canonico.trim();
          if (form.unidad_medida) datos.unidad_medida = form.unidad_medida.trim();
        } else if (form.id_catalogo) {
          datos.id_catalogo = Number(form.id_catalogo);
        } else {
          throw new Error("Elige un recurso del catálogo o crea uno nuevo.");
        }
      }

      const respuesta = await estacionesService.registrarUnidadRecurso(datos);
      setMensaje(
        `${respuesta?.mensaje || "Registrado correctamente"}. El inventario de la estación ya se actualizó.`
      );
      setForm((actual) => ({
        ...VACIO,
        categoria: actual.categoria,
        id_estacion: actual.id_estacion,
        tipo_recurso: actual.tipo_recurso,
      }));
      await cargarEstaciones();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <AppLayout ancha suelta>
      <section className="cuenta-tarjeta cuenta-tarjeta-ancha">
        <h1>Registrar unidad o recurso</h1>
        <p className="bajada">
          Da de alta una unidad móvil o un recurso del inventario. Puedes asignarlo de una vez a
          una estación; si lo dejas sin estación quedará como “Sin asignar” hasta reasignarlo.
        </p>
        {error && <p className="aviso">{error}</p>}
        {mensaje && <p className="ok">{mensaje}</p>}

        <div className="me-brigadas-opciones" role="group" aria-label="Categoría a registrar">
          <label className="me-brigada-opcion">
            <input
              type="radio"
              name="categoria"
              value="UNIDAD"
              checked={esUnidad}
              onChange={() => nuevaCategoria("UNIDAD")}
            />
            <span>Unidad móvil (vehículo con código propio)</span>
          </label>
          <label className="me-brigada-opcion">
            <input
              type="radio"
              name="categoria"
              value="RECURSO"
              checked={!esUnidad}
              onChange={() => nuevaCategoria("RECURSO")}
            />
            <span>Recurso (equipo, herramienta o insumo)</span>
          </label>
        </div>

        <form className="form-acceso" onSubmit={registrar} noValidate>
          <label className="campo" htmlFor="rec-estacion">
            <span>Estación</span>
            <select
              id="rec-estacion"
              name="id_estacion"
              value={form.id_estacion}
              onChange={cambiar}
            >
              <option value="">Sin asignar</option>
              {estaciones.map((estacion) => (
                <option key={estacion.id_estacion} value={estacion.id_estacion}>
                  {estacion.nombre}
                </option>
              ))}
            </select>
          </label>

          {esUnidad ? (
            <>
              <div className="rejilla">
                <Campo
                  id="rec-codigo"
                  name="codigo"
                  etiqueta="Código (único)"
                  value={form.codigo}
                  onChange={cambiar}
                  maxLength={50}
                  placeholder="Ej. BOM-01"
                  required
                />
                <Campo
                  id="rec-tipo-unidad"
                  name="tipo"
                  etiqueta="Tipo de unidad"
                  value={form.tipo}
                  onChange={cambiar}
                  maxLength={50}
                  placeholder="Ej. cisterna"
                  required
                />
              </div>
              <Campo
                id="rec-capacidad"
                name="capacidad"
                etiqueta="Capacidad (litros)"
                type="number"
                min="1"
                value={form.capacidad}
                onChange={cambiar}
                placeholder="Ej. 5000"
              />
            </>
          ) : (
            <>
              <div className="rejilla">
                <label className="campo" htmlFor="rec-tipo-recurso">
                  <span>Tipo de recurso</span>
                  <select
                    id="rec-tipo-recurso"
                    name="tipo_recurso"
                    value={form.tipo_recurso}
                    onChange={cambiar}
                  >
                    {TIPOS_RECURSO.map((tipo) => (
                      <option key={tipo.valor} value={tipo.valor}>
                        {tipo.etiqueta}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="campo" htmlFor="rec-catalogo">
                  <span>Recurso del catálogo</span>
                  <select
                    id="rec-catalogo"
                    name="id_catalogo"
                    value={form.id_catalogo}
                    onChange={cambiar}
                  >
                    <option value="">Selecciona una opción</option>
                    {catalogoDelTipo.map((item) => (
                      <option key={item.id_catalogo} value={item.id_catalogo}>
                        {item.nombre_canonico}
                      </option>
                    ))}
                    <option value="__nuevo__">Otro (crear en el catálogo)</option>
                  </select>
                </label>
              </div>

              {form.id_catalogo === "__nuevo__" && (
                <div className="rejilla">
                  <Campo
                    id="rec-nombre"
                    name="nombre_canonico"
                    etiqueta="Nombre del nuevo recurso"
                    value={form.nombre_canonico}
                    onChange={cambiar}
                    maxLength={100}
                    placeholder="Ej. Manguera de 1½ pulgadas"
                    required
                  />
                  <Campo
                    id="rec-medida"
                    name="unidad_medida"
                    etiqueta="Unidad de medida"
                    value={form.unidad_medida}
                    onChange={cambiar}
                    maxLength={30}
                    placeholder="Ej. unidades, litros, metros"
                  />
                </div>
              )}

              <Campo
                id="rec-cantidad"
                name="cantidad"
                etiqueta="Cantidad"
                type="number"
                min="1"
                value={form.cantidad}
                onChange={cambiar}
                required
              />
              <p className="me-ayuda-stock">
                Los equipos y herramientas se registran uno por uno con código automático; los
                insumos se guardan como un lote con su cantidad.
              </p>
            </>
          )}

          <Campo
            id="rec-motivo"
            name="motivo"
            etiqueta="Motivo del alta (opcional)"
            value={form.motivo}
            onChange={cambiar}
            maxLength={500}
          />
          <Campo
            id="rec-descripcion"
            name="descripcion"
            etiqueta="Descripción (opcional)"
            value={form.descripcion}
            onChange={cambiar}
            maxLength={500}
          />

          <div className="acciones-form">
            <button className="boton boton-oscuro" type="submit" disabled={guardando}>
              {guardando ? "Guardando…" : "Registrar en el inventario"}
            </button>
            <Link to="/recursos">Volver a Recursos y Estaciones →</Link>
            <Link to="/recursos/nueva">Registrar estación →</Link>
          </div>
        </form>
      </section>
    </AppLayout>
  );
}
