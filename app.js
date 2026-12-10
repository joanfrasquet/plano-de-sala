import { ABRE, CIERRA, cabe, duracion, elegirMesa, enMesa, personasA, siguiente, verHora } from './reservas.js';
import { EJEMPLO, MESAS } from './sala.js';

const $ = (id) => document.getElementById(id);
const AVISO = 45; // minutos antes de que llegue alguien en los que la mesa sale en amarillo
const ROPA = ['#2f4a6d', '#b8452f', '#e9e2d3', '#4f6b4a', '#d9a13b', '#7a4a63', '#22262b', '#8fa9b8'];
const PELO = ['#2b1b12', '#5b3a22', '#1a1512', '#a8793f', '#8d8a86', '#6d2f1a'];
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

const gente = (n) => `${n} ${n === 1 ? 'persona' : 'personas'}`;

function svg(tag, atributos, texto = '') {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(atributos)) e.setAttribute(k, v);
  e.textContent = texto;
  return e;
}

/** Reparte las sillas: en círculo en las redondas y enfrentadas de dos en dos en las demás. */
function sillas({ plazas, redonda }, ancho, alto) {
  return Array.from({ length: plazas }, (_, i) => {
    if (redonda) return `rotate(${(360 / plazas) * i}) translate(0 ${-ancho / 2 - 13})`;
    const x = (Math.floor(i / 2) + 0.5) * (ancho / (plazas / 2)) - ancho / 2;
    return i % 2 ? `translate(${x} ${alto / 2 + 13}) rotate(180)` : `translate(${x} ${-alto / 2 - 13})`;
  });
}

function silla(transform) {
  const g = svg('g', { class: 'silla', transform });
  const persona = svg('g', { class: 'persona' });
  persona.append(svg('ellipse', { class: 'ropa', cy: -2, rx: 21, ry: 12 }), svg('circle', { class: 'pelo', cy: 1, r: 10.5 }));
  g.append(svg('path', { d: 'M-18 16v-26q0-5 5-5h26q5 0 5 5v26z' }), svg('path', { class: 'respaldo', d: 'M-19-13q19-8 38 0' }), persona);
  return g;
}

function dibujarMesas() {
  for (const mesa of MESAS) {
    const ancho = mesa.redonda ? 80 + mesa.plazas * 12 : 56 + mesa.plazas * 25;
    const alto = mesa.redonda ? ancho : 92;
    const g = svg('g', { id: 'mesa-' + mesa.id, class: 'mesa', tabindex: 0, role: 'button', transform: `translate(${mesa.x} ${mesa.y})` });
    g.append(
      ...sillas(mesa, ancho, alto).map(silla),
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
    g.querySelectorAll('.persona').forEach((persona, i) => {
      persona.style.display = esta && i < esta.personas ? '' : 'none';
      // A cada reserva le tocan siempre los mismos, aunque cambie de mesa
      const suerte = esta ? esta.inicio / 15 + esta.nombre.length * 3 + i : 0;
      persona.children[0].style.fill = ROPA[(suerte * 5) % ROPA.length];
      persona.children[1].style.fill = PELO[(suerte * 7) % PELO.length];
    });
    g.querySelector('.linea1').textContent = reserva ? reserva.nombre : mesa.id;
    g.querySelector('.linea2').textContent = esta ? `hasta ${verHora(esta.fin)}` : pronto ? `a las ${verHora(viene.inicio)}` : '';
    g.setAttribute('aria-label', `Mesa ${mesa.id}, de ${mesa.plazas}. ` +
      (esta ? `${esta.nombre}, hasta las ${verHora(esta.fin)}` : pronto ? `Libre hasta las ${verHora(viene.inicio)}` : 'Libre'));
  }

  const personas = personasA(reservas, minuto);
  $('reloj').textContent = verHora(minuto);
  $('hora').setAttribute('aria-valuetext', verHora(minuto));
  $('resumen').textContent = personas ? `${gente(personas)} ${personas === 1 ? 'sentada' : 'sentadas'} de ${plazas}` : 'No hay nadie sentado';

  $('nueva').hidden = Boolean(abierta);
  $('sentados').hidden = !abierta;
  $('reservar').disabled = !propuesta;
  $('reservar').textContent = propuesta ? `Reservar la mesa ${propuesta.id}` : 'No queda mesa a esta hora';
  if (abierta) {
    $('quien').textContent = abierta.nombre;
    $('cuando').textContent = `Mesa ${abierta.mesa}, ${gente(abierta.personas)}, de ${verHora(abierta.inicio)} a ${verHora(abierta.fin)}`;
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

// Si hay otra pestaña abierta, sin esto la última en guardar borraría las reservas de la otra
addEventListener('storage', () => {
  reservas = leer();
  cerrar();
  pintar();
});

Object.assign($('hora'), { min: ABRE, max: CIERRA - 15, value: 21 * 60 + 15 });
dibujarMesas();
pintar();
