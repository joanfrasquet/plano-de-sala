export const ABRE = 13 * 60;
export const CIERRA = 24 * 60;

export const duracion = (personas) => (personas > 4 ? 120 : 90);

export const verHora = (minutos) =>
  `${String(Math.floor(minutos / 60) % 24).padStart(2, '0')}:${String(minutos % 60).padStart(2, '0')}`;

/** Una mesa que se queda libre a las 15:00 se puede reservar a las 15:00. */
export const estaLibre = (mesa, reservas, inicio, fin) =>
  !reservas.some((r) => r.mesa === mesa.id && r.inicio < fin && inicio < r.fin);

export const cabe = (mesa, reservas, { personas, inicio, fin }) =>
  mesa.plazas >= personas && estaLibre(mesa, reservas, inicio, fin);

/** La más pequeña en la que quepan, para no gastar una mesa de ocho con una pareja. */
export const elegirMesa = (mesas, reservas, peticion) =>
  mesas.filter((m) => cabe(m, reservas, peticion)).sort((a, b) => a.plazas - b.plazas || a.id - b.id)[0];

export const enMesa = (mesa, reservas, minuto) =>
  reservas.find((r) => r.mesa === mesa.id && r.inicio <= minuto && minuto < r.fin);

export const siguiente = (mesa, reservas, minuto) =>
  reservas.filter((r) => r.mesa === mesa.id && r.inicio > minuto).sort((a, b) => a.inicio - b.inicio)[0];

export const personasA = (reservas, minuto) =>
  reservas.reduce((total, r) => total + (r.inicio <= minuto && minuto < r.fin ? r.personas : 0), 0);
