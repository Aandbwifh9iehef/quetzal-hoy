// Pagos fijos que la persona anota en su celular, y recordatorios para su calendario.
// Solo cálculos: el HTML está en render.js y los botones en app.js.
export const sumar = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const diasEntre = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5);
const mesSiguiente = (mes) => sumar(mes + '-28', 5).slice(0, 7);
// El día 31 en un mes corto es el último día de ese mes
function fechaDelMes(mes, dia) {
  const [a, m] = mes.split('-').map(Number);
  return `${mes}-${String(Math.min(dia, new Date(Date.UTC(a, m, 0)).getUTCDate())).padStart(2, '0')}`;
}

// p: { dia, desde: día en que lo anotó, pagado: último mes pagado }
export function proximoPago(p, hoy) {
  let fecha = p.pagado ? fechaDelMes(mesSiguiente(p.pagado), p.dia) : fechaDelMes(p.desde.slice(0, 7), p.dia);
  if (!p.pagado && fecha < p.desde) fecha = fechaDelMes(mesSiguiente(fecha.slice(0, 7)), p.dia);
  // Si quedó sin marcar mucho tiempo, sigue con el mes que toca en vez de acumular atrasos
  while (diasEntre(fecha, hoy) > 20) fecha = fechaDelMes(mesSiguiente(fecha.slice(0, 7)), p.dia);
  return fecha;
}

export function cuando(fecha, hoy) {
  const n = diasEntre(hoy, fecha);
  return n === 0 ? 'Hoy' : n === 1 ? 'Mañana' : n === -1 ? 'Ayer' : n < 0 ? `Hace ${-n} días` : `En ${n} días`;
}

// Regla de calendario "cada mes, el día X"; del 29 al 31 usa el último día que exista
export function reglaMensual(dia) {
  if (dia <= 28) return `FREQ=MONTHLY;BYMONTHDAY=${dia}`;
  return `FREQ=MONTHLY;BYMONTHDAY=${Array.from({ length: dia - 27 }, (_, i) => 28 + i).join(',')};BYSETPOS=-1`;
}

export function enlacesRecordatorio({ titulo, fecha, dia }) {
  const c = (iso) => iso.replace(/-/g, '');
  return {
    google: 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(titulo) + `&dates=${c(fecha)}/${c(sumar(fecha, 1))}` + (dia ? '&recur=' + encodeURIComponent('RRULE:' + reglaMensual(dia)) : ''),
    archivo: '/recordatorio.ics?t=' + encodeURIComponent(titulo) + '&f=' + fecha + (dia ? '&d=' + dia : '')
  };
}
