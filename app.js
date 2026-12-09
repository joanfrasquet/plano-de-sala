import { ABRE, CIERRA, cabe, duracion, elegirMesa, enMesa, personasA, siguiente, verHora } from './reservas.js';
import { EJEMPLO, MESAS } from './sala.js';

const $ = (id) => document.getElementById(id);
const AVISO = 45; // minutos antes de que llegue alguien en los que la mesa sale en amarillo
const plazas = MESAS.reduce((total, m) => total + m.plazas, 0);

let reservas = leer();
let abierta; // reserva que se está mirando
let moviendo = false;
let elegida; // mesa que ha tocado quien reserva; si no hay, se propone una

function leer() {
  try {
    return JSON.parse(localStorage.getItem('reservas')) ?? structuredClone(EJEMPLO);
  } catch {
    return structuredClone(EJEMPLO);
  }
}

function guardar() {
  localStorage.setItem('reservas', JSON.stringify(reservas));
}

const ahora = () => Number($('hora').value);
const peticion = () => {
  const personas = $('personas').valueAsNumber || 1;
  return { personas, inicio: ahora(), fin: Math.min(ahora() + duracion(personas), CIERRA) };
};

function svg(tag, atributos, texto = '') {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(atributos)) e.setAttribute(k, v);
  e.textContent = texto;
  return e;
}

/** Reparte las sillas: en círculo en las redondas y a los dos lados en las demás. */
function sillas({ plazas, redonda }, ancho, alto) {
  return Array.from({ length: plazas }, (_, i) => {
    if (redonda) return `rotate(${(360 / plazas) * i}) translate(0 ${-ancho / 2 - 10})`;
    const lado = plazas / 2;
    const x = ((i % lado) + 0.5) * (ancho / lado) - ancho / 2;
    return i < lado ? `translate(${x} ${-alto / 2 - 10})` : `translate(${x} ${alto / 2 + 10}) rotate(180)`;
  });
}

function dibujarMesas() {
  for (const mesa of MESAS) {
    const ancho = mesa.redonda ? 80 + mesa.plazas * 12 : 56 + mesa.plazas * 25;
    const alto = mesa.redonda ? ancho : 92;
    const g = svg('g', { id: 'mesa-' + mesa.id, class: 'mesa', tabindex: 0, role: 'button', transform: `translate(${mesa.x} ${mesa.y})` });
    for (const transform of sillas(mesa, ancho, alto)) {
      g.append(svg('path', { class: 'silla', transform, d: 'M-19 14v-16a19 14 0 0 1 38 0v16z' }));
    }
    g.append(
      svg('rect', { class: 'mantel', x: -ancho / 2, y: -alto / 2, width: ancho, height: alto, rx: mesa.redonda ? ancho / 2 : 4 }),
      svg('text', { class: 'linea1' }),
      svg('text', { class: 'linea2', y: 22 }),
    );
    g.addEventListener('click', () => tocar(mesa));
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        tocar(mesa);
      }
    });
    $('mesas').append(g);
  }
}

function tocar(mesa) {
  $('mensaje').textContent = '';
  if (moviendo) {
    const resto = reservas.filter((r) => r !== abierta);
    if (cabe(mesa, resto, abierta)) {
      abierta.mesa = mesa.id;
      moviendo = false;
      guardar();
      $('mensaje').textContent = `${abierta.nombre} pasa a la mesa ${mesa.id}.`;
    } else {
      $('mensaje').textContent = `En la mesa ${mesa.id} no caben o está ocupada a esa hora.`;
    }
  } else {
    abierta = enMesa(mesa, reservas, ahora());
    if (!abierta) {
      if (cabe(mesa, reservas, peticion())) elegida = mesa;
      else $('mensaje').textContent = `La mesa ${mesa.id} es de ${mesa.plazas} y ${porQueNo(mesa)}.`;
    }
  }
  pintar();
}

const porQueNo = (mesa) =>
  mesa.plazas < peticion().personas ? 'no caben' : `la esperan a las ${verHora(siguiente(mesa, reservas, ahora()).inicio)}`;

function pintar() {
  const minuto = ahora();
  const pide = peticion();
  if (elegida && !cabe(elegida, reservas, pide)) elegida = undefined;
  const propuesta = elegida ?? elegirMesa(MESAS, reservas, pide);

  for (const mesa of MESAS) {
    const g = $('mesa-' + mesa.id);
    const esta = enMesa(mesa, reservas, minuto);
    const viene = siguiente(mesa, reservas, minuto);
    const pronto = !esta && viene && viene.inicio - minuto <= AVISO;
    const reserva = esta ?? (pronto ? viene : undefined);
    g.setAttribute('class', ['mesa', esta && 'ocupada', pronto && 'pronto',
      !abierta && mesa === propuesta && 'propuesta', esta && esta === abierta && 'abierta'].filter(Boolean).join(' '));
    g.querySelector('.linea1').textContent = reserva ? reserva.nombre : mesa.id;
    g.querySelector('.linea2').textContent = esta ? `hasta ${verHora(esta.fin)}` : pronto ? `a las ${verHora(viene.inicio)}` : '';
    g.setAttribute('aria-label', `Mesa ${mesa.id}, de ${mesa.plazas}. ` +
      (esta ? `${esta.nombre}, hasta las ${verHora(esta.fin)}` : pronto ? `Libre hasta las ${verHora(viene.inicio)}` : 'Libre'));
  }

  const personas = personasA(reservas, minuto);
  $('reloj').textContent = verHora(minuto);
  $('hora').setAttribute('aria-valuetext', verHora(minuto));
  $('resumen').textContent = personas ? `${personas} personas sentadas de ${plazas}` : 'No hay nadie sentado';

  $('nueva').hidden = Boolean(abierta);
  $('sentados').hidden = !abierta;
  $('reservar').disabled = !propuesta;
  $('reservar').textContent = propuesta ? `Reservar la mesa ${propuesta.id}` : 'No queda mesa a esta hora';
  if (abierta) {
    $('quien').textContent = abierta.nombre;
    $('cuando').textContent = `Mesa ${abierta.mesa}, ${abierta.personas} personas, de ${verHora(abierta.inicio)} a ${verHora(abierta.fin)}`;
    $('mover').textContent = moviendo ? 'Toca la mesa nueva' : 'Cambiar de mesa';
  }

  $('barras').replaceChildren(...Array.from({ length: (CIERRA - ABRE) / 15 }, (_, i) => {
    const barra = document.createElement('i');
    barra.style.height = `${(personasA(reservas, ABRE + i * 15) / plazas) * 100}%`;
    if (ABRE + i * 15 === minuto) barra.className = 'ahora';
    if (i % 4 === 0) barra.dataset.hora = Math.floor((ABRE + i * 15) / 60);
    return barra;
  }));
}

function cerrar() {
  abierta = undefined;
  moviendo = false;
}

$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  const pide = peticion();
  const mesa = elegida ?? elegirMesa(MESAS, reservas, pide);
  if (abierta || !mesa) return;
  const nombre = $('nombre').value.trim();
  if (!nombre) return;
  reservas.push({ mesa: mesa.id, nombre, ...pide });
  guardar();
  elegida = undefined;
  $('nombre').value = '';
  $('mensaje').textContent = `${nombre}, mesa ${mesa.id}, hasta las ${verHora(pide.fin)}.`;
  pintar();
});

$('anular').addEventListener('click', () => {
  reservas = reservas.filter((r) => r !== abierta);
  $('mensaje').textContent = `Anulada la reserva de ${abierta.nombre}.`;
  guardar();
  cerrar();
  pintar();
});
$('mover').addEventListener('click', () => { moviendo = !moviendo; pintar(); });
$('cerrar').addEventListener('click', () => { cerrar(); pintar(); });
$('personas').addEventListener('input', pintar);
$('hora').addEventListener('input', () => { cerrar(); $('mensaje').textContent = ''; pintar(); });
$('ejemplo').addEventListener('click', () => {
  localStorage.removeItem('reservas');
  reservas = structuredClone(EJEMPLO);
  cerrar();
  $('mensaje').textContent = '';
  pintar();
});

Object.assign($('hora'), { min: ABRE, max: CIERRA - 15, value: 21 * 60 + 15 });
dibujarMesas();
pintar();
