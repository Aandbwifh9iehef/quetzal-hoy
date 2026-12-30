// Archivo de calendario (.ics) para el botón de recordar. No se guarda nada: se arma con lo que trae el enlace.
import { sumar, reglaMensual } from '../public/pagos.js';

const texto = (s) => s.replace(/\\/g, '\\\\').replace(/([;,])/g, '\\$1');

export function icsRecordatorio(params, ahora = new Date()) {
  const titulo = (params.get('t') ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, 80);
  const fecha = params.get('f') ?? '';
  const dia = params.has('d') ? Number(params.get('d')) : null;
  const valida = /^20\d{2}-\d{2}-\d{2}$/.test(fecha) && !Number.isNaN(Date.parse(fecha)) && sumar(fecha, 0) === fecha;
  // Sin enlaces en el título: así nadie puede usar esta dirección para mandar eventos engañosos
  if (!titulo || !valida || /https?:|www\.|\/\//i.test(titulo) || (dia !== null && !(Number.isInteger(dia) && dia >= 1 && dia <= 31))) return null;
  const c = (iso) => iso.replace(/-/g, '');
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Al cambio//Recordatorio//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT', `UID:${c(fecha)}-${[...titulo].reduce((h, x) => (h * 31 + x.codePointAt(0)) >>> 0, 7).toString(36)}@hoy.compoundclub.fyi`,
    `DTSTAMP:${ahora.toISOString().replace(/[-:]|\.\d+/g, '')}`,
    `DTSTART;VALUE=DATE:${c(fecha)}`, `DTEND;VALUE=DATE:${c(sumar(fecha, 1))}`, `SUMMARY:${texto(titulo)}`,
    ...(dia ? [`RRULE:${reglaMensual(dia)}`] : []),
    // Avisa el día antes a las 9 de la mañana
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${texto(titulo)}`, 'TRIGGER:-PT15H', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', ''
  ].join('\r\n');
}
