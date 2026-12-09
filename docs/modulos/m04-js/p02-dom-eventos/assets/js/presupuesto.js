/* =====================================================================
   presupuesto.js — Programa de la Práctica 2 (Módulo IV)
   Presupuesto interactivo con el DOM y eventos.
   Se carga después de servicios.js (ambos con defer): aquí ya existe
   el arreglo SERVICIOS y el árbol del DOM está completo.
   ===================================================================== */
"use strict";

// Función pura de la Práctica 1
function formatearPrecio(valor) {
  if (valor === null) {
    return "no aplica";
  }
  return `B/. ${valor.toFixed(2)}`;
}

// =====================================================================
// PASO 1 · Referencias y tabla de servicios
// =====================================================================

// 1.1 Referencias a los elementos de la página
const tablaServicios = document.querySelector("#tabla-servicios");
const sinResultados = document.querySelector("#sin-resultados");
const filtroCategoria = document.querySelector("#filtro-categoria");
const filtroEspecie = document.querySelector("#filtro-especie");
const buscar = document.querySelector("#buscar");
const listaPlan = document.querySelector("#lista-plan");
const planVacio = document.querySelector("#plan-vacio");
const totalPlan = document.querySelector("#total-plan");
const formSolicitud = document.querySelector("#form-solicitud");
const resumen = document.querySelector("#resumen");

// Códigos de los servicios elegidos, sin repetir
const plan = [];

// 1.2 Función auxiliar: crea una celda <td>
function crearCelda(texto, clase) {
  const td = document.createElement("td");
  td.textContent = texto;
  if (clase) td.classList.add(clase);
  return td;
}

// 1.3 Crea una fila para cada servicio
function crearFila(servicio) {
  const fila = document.createElement("tr");
  fila.dataset.codigo = servicio.codigo;

  // Cinco celdas de texto
  fila.append(
    crearCelda(servicio.codigo),
    crearCelda(servicio.nombre),
    crearCelda(servicio.categoria),
    crearCelda(
      formatearPrecio(servicio.precioPerro),
      servicio.precioPerro === null ? "no-aplica" : ""
    ),
    crearCelda(
      formatearPrecio(servicio.precioGato),
      servicio.precioGato === null ? "no-aplica" : ""
    )
  );

  // Sexta celda: botón para agregar
  const boton = document.createElement("button");
  boton.type = "button";
  boton.dataset.codigo = servicio.codigo;

  const celdaBoton = document.createElement("td");
  celdaBoton.append(boton);
  fila.append(celdaBoton);

  // Comprueba si el servicio ya está en el plan
  if (plan.includes(servicio.codigo)) {
    fila.classList.add("en-plan");
    boton.textContent = "En el plan";
    boton.disabled = true;
  } else {
    boton.textContent = "Agregar";
  }

  return fila;
}

// 1.4 y 2.2 Pinta la tabla aplicando los filtros
function pintarTabla() {
  const categoria = filtroCategoria.value;
  const texto = buscar.value.trim().toLowerCase();

  const visibles = SERVICIOS.filter((s) =>
    (categoria === "todas" || s.categoria === categoria) &&
    s.nombre.toLowerCase().includes(texto)
  );

  tablaServicios.replaceChildren(...visibles.map(crearFila));
  sinResultados.hidden = visibles.length > 0;
}

// =====================================================================
// PASO 2 · Filtros
// =====================================================================

// 2.1 Genera una opción por cada categoría distinta
function llenarCategorias() {
  const categorias = [...new Set(SERVICIOS.map((s) => s.categoria))];

  const opciones = categorias.map((categoria) => {
    const opcion = document.createElement("option");
    opcion.value = categoria;
    opcion.textContent = categoria;
    return opcion;
  });

  filtroCategoria.append(...opciones);
}

// 2.3 Eventos de los filtros
filtroCategoria.addEventListener("change", pintarTabla);
buscar.addEventListener("input", pintarTabla);
filtroEspecie.addEventListener("change", pintarPlan);

// =====================================================================
// PASO 3 · Mi plan
// =====================================================================

// 3.1 Devuelve el precio según la especie seleccionada
function precioSegunEspecie(servicio) {
  return filtroEspecie.value === "perro"
    ? servicio.precioPerro
    : servicio.precioGato;
}

// 3.2 Muestra los servicios elegidos y calcula el total
function pintarPlan() {
  // 1. De códigos a servicios completos
  const elegidos = plan.map((codigo) =>
    SERVICIOS.find((s) => s.codigo === codigo)
  );

  // 2. Crea un elemento <li> por cada servicio
  const items = elegidos.map((servicio) => {
    const li = document.createElement("li");
    li.dataset.codigo = servicio.codigo;

    const precio = precioSegunEspecie(servicio);
    const texto = document.createElement("span");

    texto.textContent = precio === null
      ? `${servicio.nombre} · no aplica a esta especie`
      : `${servicio.nombre} · ${formatearPrecio(precio)}`;

    if (precio === null) {
      texto.classList.add("no-suma");
    }

    const quitar = document.createElement("button");
    quitar.type = "button";
    quitar.textContent = "Quitar";

    li.append(texto, quitar);
    return li;
  });

  listaPlan.replaceChildren(...items);

  // 3. Aviso de plan vacío
  planVacio.hidden = plan.length > 0;

  // 4. Calcula el total, ignorando los precios null
  const total = elegidos.reduce(
    (suma, s) => suma + (precioSegunEspecie(s) ?? 0),
    0
  );

  totalPlan.textContent = formatearPrecio(total);
}

// 3.3 Un solo manejador delegado para los botones Agregar
tablaServicios.addEventListener("click", (event) => {
  const boton = event.target.closest("button[data-codigo]");
  if (!boton) return;

  const codigo = boton.dataset.codigo;

  if (!plan.includes(codigo)) {
    plan.push(codigo);
    pintarTabla();
    pintarPlan();
  }
});

// 3.4 Un solo manejador delegado para los botones Quitar
listaPlan.addEventListener("click", (event) => {
  const boton = event.target.closest("button");
  if (!boton) return;

  const codigo = boton.closest("li").dataset.codigo;
  plan.splice(plan.indexOf(codigo), 1);

  pintarTabla();
  pintarPlan();
});

// =====================================================================
// PASO 4 · Solicitud con validación
// =====================================================================

// 4.1 Referencias a los campos del formulario
const { dueno, correo, mascota, fecha } = formSolicitud.elements;
const campos = [dueno, correo, mascota, fecha];

// 4.2 Devuelve el mensaje de error correspondiente
function mensajePara(campo) {
  const v = campo.validity;

  if (v.valueMissing) return "Este dato es obligatorio.";
  if (v.typeMismatch) {
    return "Escribe un correo válido, por ejemplo nombre@dominio.com.";
  }
  if (v.tooShort) {
    return `Escribe al menos ${campo.minLength} caracteres.`;
  }
  if (v.customError) return campo.validationMessage;

  return "";
}

// 4.3 Muestra el error debajo del campo
function mostrarError(campo) {
  document.querySelector(`#error-${campo.id}`).textContent =
    mensajePara(campo);

  campo.classList.toggle("invalido", !campo.validity.valid);
}

// 4.4 La clínica no atiende los domingos
function revisarFecha() {
  fecha.setCustomValidity("");

  if (fecha.value) {
    const dia = new Date(`${fecha.value}T12:00`).getDay();

    if (dia === 0) {
      fecha.setCustomValidity(
        "La clínica no atiende los domingos. Elige otro día."
      );
    }
  }
}

// 4.5 Revisa los campos mientras se escribe
formSolicitud.addEventListener("input", (event) => {
  if (event.target === fecha) {
    revisarFecha();
  }

  mostrarError(event.target);
});

// 4.6 Valida y procesa el envío de la solicitud
formSolicitud.addEventListener("submit", (event) => {
  event.preventDefault();

  // 1. Validar los campos
  revisarFecha();
  campos.forEach(mostrarError);

  if (!formSolicitud.checkValidity()) {
    campos.find((c) => !c.validity.valid).focus();
    resumen.textContent = "Revisa los datos marcados.";
    return;
  }

  // 2. El plan no puede estar vacío
  if (plan.length === 0) {
    resumen.textContent =
      "Agrega al menos un servicio a tu plan antes de enviar la solicitud.";
    return;
  }

  // 3. Construir el objeto de la solicitud
  const datos = Object.fromEntries(new FormData(formSolicitud));

  const solicitud = {
    ...datos,
    especie: filtroEspecie.value,
    servicios: [...plan],
    total: totalPlan.textContent
  };

  console.log("Solicitud enviada:", solicitud);

  resumen.textContent =
    `Gracias, ${solicitud.dueno}. Recibimos la solicitud para ${solicitud.mascota} ` +
    `(${plan.length} servicio(s), ${solicitud.total}) para el ${solicitud.fecha}. ` +
    `Te escribiremos a ${solicitud.correo}.`;

  formSolicitud.reset();
});

// =====================================================================
// INICIO
// =====================================================================
llenarCategorias();
pintarTabla();
pintarPlan();
