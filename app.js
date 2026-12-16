
// Configuración de WhatsApp
// Dejar vacío para utilizar el modo demostración.
const WHATSAPP = '';

const habitaciones = {
    'Habitación Simple': { precio: 50, capacidad: 1 },
    'Habitación Doble': { precio: 80, capacidad: 2 },
    'Habitación Familiar': { precio: 120, capacidad: 4 }
};

const $ = id => document.getElementById(id);

let mensajeActual = '';
let focoAnterior;

const numeroValido = () => /^[1-9]\d{7,14}$/.test(WHATSAPP);

// ==========================================
// VALIDACIÓN DE FECHAS
// ==========================================

function fechaLocal(fecha = new Date()) {
    return `${fecha.getFullYear()}-${String(fecha.getMonth()+1).padStart(2,'0')}-${String(fecha.getDate()).padStart(2,'0')}`;
}

function diaSiguiente(valor) {
    const fecha = new Date(valor + 'T12:00:00');
    fecha.setDate(fecha.getDate() + 1);
    return fechaLocal(fecha);
}

function actualizarFechas() {

    const llegada = $('fecha-llegada');
    const salida = $('fecha-salida');

    llegada.min = fechaLocal();

    if (llegada.value && llegada.value < llegada.min) {
        llegada.value = '';
    }

    salida.min = diaSiguiente(llegada.value || llegada.min);

    if (salida.value && salida.value < salida.min) {
        salida.value = '';
    }
}

// ==========================================
// SELECCIÓN DE HABITACIONES
// ==========================================

function seleccionarCuarto(nombreHabitacion) {

    if (!habitaciones[nombreHabitacion]) return;

    $('habitacion_seleccionada').value = nombreHabitacion;

    $('inicio').scrollIntoView({
        behavior: 'smooth'
    });

    $('fecha-llegada').focus({
        preventScroll: true
    });
}

// ==========================================
// VENTANA MODAL
// ==========================================

function mostrarModal(titulo, mensaje) {

    focoAnterior = document.activeElement;
    mensajeActual = mensaje;

    $('titulo-modal').textContent = titulo;

    $('mensaje-modal').textContent = mensaje +
        (numeroValido()
            ? '\n\nLa solicitud requiere confirmación.'
            : '\n\nModo demostración: no se enviará ninguna solicitud real.');

    $('enviar-whatsapp').hidden = !numeroValido();

    $('modal-reserva').classList.add('mostrar');

    $('modal-reserva').querySelector('button').focus();
}

function cerrarModal() {

    $('modal-reserva').classList.remove('mostrar');

    focoAnterior?.focus();
}

// ==========================================
// SISTEMA DE COTIZACIÓN DE RESERVAS
// ==========================================

function iniciarReserva() {

    actualizarFechas();

    if (!$('reserva-form').reportValidity()) return;

    const llegada = $('fecha-llegada').value;
    const salida = $('fecha-salida').value;
    const huespedes = Number($('cant_huespedes').value);
    const nombre = $('habitacion_seleccionada').value;

    const cuarto = habitaciones[nombre];

    const noches =
        (Date.parse(salida) - Date.parse(llegada)) / 86400000;

    if (!cuarto ||
        !Number.isInteger(noches) ||
        noches < 1 ||
        llegada < fechaLocal()) {

        alert('Selecciona una habitación y fechas válidas.');
        return;
    }

    if (!Number.isInteger(huespedes) ||
        huespedes < 1 ||
        huespedes > cuarto.capacidad) {

        alert(`Esta habitación admite hasta ${cuarto.capacidad} huésped(es).`);
        return;
    }

    // Guardar selección en LocalStorage
    try {

        localStorage.setItem(
            'miReservaHospedaje',
            JSON.stringify({
                fechallegada: llegada,
                fechasalida: salida,
                cantidadhuespedes: huespedes,
                habitacion: nombre
            })
        );

    } catch (_) {
        // Almacenamiento no disponible
    }

    mostrarModal(
        'Cotización de hospedaje',
        `Hola, quisiera consultar una reserva en Hospedaje R&V.\nHabitación: ${nombre}\nLlegada: ${llegada}\nSalida: ${salida}\nHuéspedes: ${huespedes}\nNoches: ${noches}\nPrecio por noche: S/ ${cuarto.precio.toFixed(2)}\nTotal estimado: S/ ${(noches * cuarto.precio).toFixed(2)}`
    );
}

// ==========================================
// RECUPERAR SELECCIÓN GUARDADA
// ==========================================

function cargarReservaGuardada() {

    try {

        const datos = JSON.parse(
            localStorage.getItem('miReservaHospedaje') || 'null'
        );

        if (!datos) return;

        $('fecha-llegada').value =
            datos.fechallegada || '';

        $('fecha-salida').value =
            datos.fechasalida || '';

        $('cant_huespedes').value =
            datos.cantidadhuespedes || 1;

        if (habitaciones[datos.habitacion]) {

            $('habitacion_seleccionada').value =
                datos.habitacion;
        }

    } catch (_) {
        // Datos antiguos o almacenamiento no disponible
    }
}

// ==========================================
// INICIALIZACIÓN DE LA PÁGINA
// ==========================================

document.addEventListener('DOMContentLoaded', () => {

    cargarReservaGuardada();
    actualizarFechas();

    $('fecha-llegada').addEventListener(
        'change',
        actualizarFechas
    );

    $('reserva-form').addEventListener('submit', e => {

        e.preventDefault();
        iniciarReserva();

    });

    // Menú hamburguesa
    const menu = $('nav-menu');
    const boton = $('btn-hamburger');

    boton.addEventListener('click', () => {

        boton.setAttribute(
            'aria-expanded',
            String(menu.classList.toggle('activo'))
        );

    });

    menu.querySelectorAll('a').forEach(a => {

        a.addEventListener('click', () => {

            menu.classList.remove('activo');
            boton.setAttribute('aria-expanded', 'false');

        });

    });

    if (numeroValido()) {

        $('telefono-publico').textContent = '+' + WHATSAPP;

    }

    // Formulario de contacto
    $('form-contacto-directo').addEventListener('submit', e => {

        e.preventDefault();

        mostrarModal(
            'Consulta de contacto',
            `Nombre: ${$('nombre-completo').value.trim()}\nCorreo: ${$('correo-contacto').value.trim()}\nConsulta: ${$('mensaje-contacto').value.trim()}`
        );

    });

    // Enviar solicitud mediante WhatsApp
    $('enviar-whatsapp').addEventListener('click', () => {

        if (numeroValido()) {

            window.open(
                `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensajeActual)}`,
                '_blank',
                'noopener,noreferrer'
            );

        }

    });

    // Cerrar modal con Escape
    document.addEventListener('keydown', e => {

        if (e.key === 'Escape' &&
            $('modal-reserva').classList.contains('mostrar')) {

            cerrarModal();

        }

    });

});

// ==========================================
// CARRUSEL DE HABITACIONES
// ==========================================

const galeriaFotos = {

    'img-simple': [
        'img/hab-simple.jpg',
        'img/bano-simple.jpg'
    ],

    'img-doble': [
        'img/hab-doble.jpg',
        'img/bano-doble.jpg'
    ],

    'img-familiar': [
        'img/hab-familiar.jpg',
        'img/bano-familiar.jpg'
    ]

};

const indicesCarrusel = {

    'img-simple': 0,
    'img-doble': 0,
    'img-familiar': 0

};

function cambiarFoto(idElemento, direccion) {

    const listaFotos = galeriaFotos[idElemento];

    const elementoImg =
        document.getElementById(idElemento);

    if (listaFotos && elementoImg) {

        elementoImg.style.opacity = '0.3';

        setTimeout(() => {

            let nuevoIndice =
                indicesCarrusel[idElemento] + direccion;

            if (nuevoIndice >= listaFotos.length) {

                nuevoIndice = 0;

            } else if (nuevoIndice < 0) {

                nuevoIndice = listaFotos.length - 1;

            }

            indicesCarrusel[idElemento] = nuevoIndice;

            elementoImg.src = listaFotos[nuevoIndice];

            elementoImg.style.opacity = '1';

        }, 150);

    }

}
