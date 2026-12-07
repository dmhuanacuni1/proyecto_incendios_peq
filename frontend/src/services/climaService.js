/**
 * Servicios de apoyo geográfico para el alta/edición de estaciones.
 * La geocodificación inversa usa Nominatim (OpenStreetMap).
 */
const URL_NOMINATIM = "https://nominatim.openstreetmap.org/reverse";

const cacheUbicaciones = new Map();

function primerValor(...valores) {
  return valores.find((valor) => typeof valor === "string" && valor.trim()) || "";
}

/**
 * Devuelve la dirección legible de un punto (lat/lng) y sus componentes.
 * @returns {Promise<{ubicacion: string, calle: string, zona: string, ciudad: string, departamento: string, latitud: number, longitud: number}>}
 */
export async function ubicacionDePunto(latitud, longitud) {
  const lat = Number(latitud);
  const lng = Number(longitud);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    throw new Error("Las coordenadas no son válidas.");
  }

  const clave = `${lat.toFixed(6)},${lng.toFixed(6)}`;
  if (cacheUbicaciones.has(clave)) return cacheUbicaciones.get(clave);

  const parametros = new URLSearchParams({
    format: "jsonv2",
    lat: String(lat),
    lon: String(lng),
    addressdetails: "1",
    "accept-language": "es",
  });

  const respuesta = await fetch(`${URL_NOMINATIM}?${parametros.toString()}`, {
    headers: { Accept: "application/json" },
  });
  if (!respuesta.ok) {
    throw new Error("No se pudo obtener la dirección del punto.");
  }

  const datos = await respuesta.json();
  const direccion = datos.address || {};

  const calle = [direccion.road, direccion.house_number]
    .filter(Boolean)
    .join(" ");
  const zona = primerValor(
    direccion.suburb,
    direccion.neighbourhood,
    direccion.quarter,
    direccion.city_district,
    direccion.village
  );
  const ciudad = primerValor(
    direccion.city,
    direccion.town,
    direccion.municipality,
    direccion.county
  );
  const departamento = primerValor(direccion.state, direccion.region);

  const ubicacion =
    primerValor(datos.display_name) ||
    [calle, zona, ciudad, departamento].filter(Boolean).join(", ") ||
    "Ubicación seleccionada en el mapa";

  const resultado = {
    ubicacion,
    calle,
    zona,
    ciudad,
    departamento,
    latitud: lat,
    longitud: lng,
  };

  cacheUbicaciones.set(clave, resultado);
  return resultado;
}
