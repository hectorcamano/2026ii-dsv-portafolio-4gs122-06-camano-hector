/* estado.js — Gestión de los estados de la interfaz.
   Práctica 4 · Paso 3. */

// Crea y devuelve las funciones para controlar los estados.
export function crearEstado({ contenedor, mensaje, reintentar, controles }) {

  // Habilita o deshabilita los controles.
  function habilitar(activo) {
    controles.forEach(control => {
      control.disabled = !activo;
    });
  }

  // Estado de carga.
  function cargando(texto = "Cargando servicios…") {
    contenedor.classList.remove("con-error");
    mensaje.textContent = texto;
    reintentar.hidden = true;
    habilitar(false);
  }

  // Estado correcto.
  function listo() {
    contenedor.classList.remove("con-error");
    mensaje.textContent = "";
    reintentar.hidden = true;
    habilitar(true);
  }

  // Estado de error.
  function error(texto) {
    contenedor.classList.add("con-error");
    mensaje.textContent = texto;
    reintentar.hidden = false;
    habilitar(true);
  }

  return { cargando, listo, error };
}

// Convierte los errores técnicos en mensajes comprensibles.
export function mensajeDeError(error) {
  if (error instanceof TypeError) {
    return "No se pudo conectar con los servicios. Comprueba que estés usando Live Server y vuelve a intentarlo.";
  }

  if (error instanceof SyntaxError) {
    return "El archivo de servicios contiene JSON inválido. Revisa su contenido.";
  }

  return `No se pudieron leer los servicios: ${error.message}.`;
}