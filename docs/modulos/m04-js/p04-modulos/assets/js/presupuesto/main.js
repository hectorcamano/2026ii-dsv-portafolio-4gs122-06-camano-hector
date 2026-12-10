/* main.js — Punto de entrada del presupuesto (Práctica 4).
   Solo importa, conecta y arranca: no contiene lógica propia.
   Paso 5. */

// 5.1 Importaciones de los módulos.
import { obtenerServicios } from "./api.js";
import { crearEstado, mensajeDeError } from "./estado.js";
import {
  iniciarTabla,
  usarServicios,
  pintarPlan
} from "./tabla.js";
import {
  iniciarSolicitud,
  botonEnviar
} from "./solicitud.js";

// 5.2 Objeto para controlar los estados de la interfaz.
const estado = crearEstado({
  contenedor: document.querySelector("#estado-carga"),
  mensaje: document.querySelector("#mensaje-carga"),
  reintentar: document.querySelector("#btn-reintentar"),
  controles: [
    document.querySelector("#filtro-categoria"),
    document.querySelector("#filtro-especie"),
    document.querySelector("#buscar"),
    botonEnviar
  ]
});

// 5.3 Carga los servicios y controla los posibles errores.
async function cargarServicios() {
  estado.cargando();

  try {
    usarServicios(await obtenerServicios());
    estado.listo();
  } catch (error) {
    console.error("No se pudieron cargar los servicios:", error);
    estado.error(mensajeDeError(error));
  }
}

// 5.4 Arranque de la aplicación.
document.querySelector("#btn-reintentar")
  .addEventListener("click", cargarServicios);

iniciarTabla();
iniciarSolicitud();
pintarPlan();
cargarServicios();
