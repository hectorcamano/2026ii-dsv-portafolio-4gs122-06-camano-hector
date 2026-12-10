/* plan.js — Estado del plan: patrón módulo y Singleton.
   Práctica 4 · Paso 2. */

const codigos = [];   // privado: los códigos elegidos, sin repetir
const oyentes = [];   // funciones a las que se avisa cuando el plan cambia

// Llama a cada función guardada en oyentes. No se exporta.
function avisar() {
  oyentes.forEach(funcion => funcion());
}

// Agrega un código si todavía no existe.
export function agregar(codigo) {
  if (codigos.includes(codigo)) {
    return false;
  }

  codigos.push(codigo);
  avisar();
  return true;
}

// Quita un código si existe.
export function quitar(codigo) {
  const indice = codigos.indexOf(codigo);

  if (indice === -1) {
    return;
  }

  codigos.splice(indice, 1);
  avisar();
}

// Comprueba si un código está en el plan.
export function contiene(codigo) {
  return codigos.includes(codigo);
}

// Devuelve una copia del arreglo, no el original.
export function listar() {
  return [...codigos];
}

// Registra una función que será llamada cuando cambie el plan.
export function alCambiar(funcion) {
  oyentes.push(funcion);
}
