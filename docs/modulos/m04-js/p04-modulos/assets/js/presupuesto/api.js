/* api.js — Acceso a los datos. Es el único módulo que sabe de dónde salen
   los servicios. No toca el DOM.
   Práctica 4 · Paso 1.2. */

const URL_SERVICIOS = "data/servicios.json"; // privado del módulo

// Obtiene los servicios desde el archivo JSON.
export async function obtenerServicios() {
  const respuesta = await fetch(URL_SERVICIOS);

  if (!respuesta.ok) {
    throw new Error(`HTTP ${respuesta.status}: ${respuesta.statusText}`);
  }

  const datos = await respuesta.json();

  console.info(
    `Servicios cargados: ${datos.servicios.length} (actualizado el ${datos.actualizado})`
  );

  return datos.servicios;
}