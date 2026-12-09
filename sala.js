// Medidas en centímetros, vistas desde arriba
export const MESAS = [
  { id: 1, x: 165, y: 190, plazas: 2, redonda: true },
  { id: 2, x: 165, y: 400, plazas: 2, redonda: true },
  { id: 3, x: 165, y: 610, plazas: 2, redonda: true },
  { id: 4, x: 385, y: 230, plazas: 4, redonda: true },
  { id: 5, x: 385, y: 540, plazas: 4, redonda: true },
  { id: 6, x: 700, y: 190, plazas: 4 },
  { id: 7, x: 960, y: 190, plazas: 4 },
  { id: 8, x: 700, y: 430, plazas: 6, redonda: true },
  { id: 9, x: 985, y: 440, plazas: 8 },
  { id: 10, x: 680, y: 685, plazas: 2 },
  { id: 11, x: 860, y: 685, plazas: 2 },
  { id: 12, x: 1070, y: 685, plazas: 4 },
];

const h = (hora) => { const [a, b] = hora.split(':').map(Number); return a * 60 + b; };
const r = (mesa, nombre, personas, inicio, fin) => ({ mesa, nombre, personas, inicio: h(inicio), fin: h(fin) });

// Un viernes inventado
export const EJEMPLO = [
  r(4, 'Ferrer', 4, '13:30', '15:15'), r(6, 'Amparo', 3, '13:45', '15:15'), r(1, 'Guillem', 2, '14:00', '15:30'),
  r(8, 'Cumple Neus', 6, '14:00', '16:30'), r(2, 'Sendra', 2, '14:15', '15:45'), r(7, 'Moll', 4, '14:30', '16:15'),
  r(10, 'Iris', 2, '15:00', '16:15'),
  r(3, 'Costa', 2, '20:00', '21:30'), r(5, 'Los Peris', 4, '20:15', '21:45'), r(12, 'Mulet', 4, '20:30', '22:15'),
  r(9, 'Cena del club', 8, '20:45', '23:30'), r(6, 'Bea', 4, '21:00', '22:30'), r(1, 'Tomàs', 2, '21:00', '22:30'),
  r(11, 'Ivars', 2, '21:15', '22:45'), r(8, 'Cardona', 5, '21:15', '23:15'), r(4, 'Roser', 3, '21:45', '23:15'),
  r(3, 'Pau', 2, '22:00', '23:30'), r(5, 'Signes', 4, '22:15', '23:45'),
];
