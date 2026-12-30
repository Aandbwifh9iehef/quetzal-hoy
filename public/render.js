// HTML de Hoy, Noticias, Fechas e Invertir. Lo usan el Worker (para que la página llegue con contenido y
// Google la lea) y el navegador (para actualizar sin recargar). Mismas funciones = mismo resultado.

import { FOTOS } from './fotos.js';

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export function fechaCorta(iso) {
  const p = String(iso).slice(0, 10).split('-');
  return `${parseInt(p[2], 10)} ${MESES[parseInt(p[1], 10) - 1]} ${p[0]}`;
}
export function fechaMini(iso) {
  const p = String(iso).slice(0, 10).split('-');
  return `${parseInt(p[2], 10)} ${MESES[parseInt(p[1], 10) - 1]}`;
}
const DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
export function fechaDia(iso) {
  return `${DIAS[new Date(iso + 'T12:00:00Z').getUTCDay()]} ${fechaMini(iso)}`;
}
// Guatemala está siempre en UTC-6: así "hoy" no cambia a las 6 de la tarde
export function hoyGuatemala(ahora = new Date()) {
  return new Date(ahora.getTime() - 6 * 3600_000).toISOString().slice(0, 10);
}
export function q(n, dec = 2) {
  const p = n.toFixed(dec).split('.');
  p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return 'Q ' + p.join('.');
}
export function esc(s) {
  return String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
export const pct = (n) => (Math.round(n * 100) / 100).toFixed(2) + '%';
const conSigno = (n, dec) => (n < 0 ? '−' : '') + Math.abs(n).toFixed(dec);

// Íconos de línea (Lucide, trazo 1.5)
export const ICONOS = {
  sube: '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
  baja: '<path d="m7 7 10 10"/><path d="M17 7v10H7"/>',
  igual: '<path d="M5 12h14"/>',
  compartir: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98"/><path d="m15.41 6.51-6.82 3.98"/>',
  externo: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  atras: '<path d="m15 18-6-6 6-6"/>',
  adelante: '<path d="m9 18 6-6-6-6"/>',
  abajo: '<path d="m6 9 6 6 6-6"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  alerta: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  compartirIos: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="m16 6-4-4-4 4"/><path d="M12 2v13"/>',
  menu: '<circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/>',
  tendencia: '<path d="M22 7 13.5 15.5 8.5 10.5 2 17"/><path d="M16 7h6v6"/>',
  banco: '<path d="M3 22h18"/><path d="M6 18v-7"/><path d="M10 18v-7"/><path d="M14 18v-7"/><path d="M18 18v-7"/><path d="M12 2 20 7H4z"/>',
  enviar: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  gasolina: '<path d="M3 22h12"/><path d="M4 9h10"/><path d="M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18"/><path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 4 0V9.83a2 2 0 0 0-.59-1.42L18 5"/>',
  canasta: '<path d="m15 11-1 9"/><path d="m19 11-4-7"/><path d="M2 11h20"/><path d="m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4"/><path d="M4.5 15.5h15"/><path d="m5 11 4-7"/><path d="m9 11 1 9"/>',
  billete: '<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
  carrito: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
  maletin: '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
  recibo: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/>',
  barco: '<path d="M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1 .6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M19.38 20A11.6 11.6 0 0 0 21 14l-9-4-9 4c0 2.9.94 5.34 2.81 7.76"/><path d="M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6"/><path d="M12 10v4"/><path d="M12 2v3"/>',
  fabrica: '<path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M17 18h1"/><path d="M12 18h1"/><path d="M7 18h1"/>',
  mercado: '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>',
  chip: '<rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2"/>',
  casa: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  salud: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  mundo: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  billetera: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  tijeras: '<circle cx="6" cy="6" r="3"/><path d="M8.12 8.12 12 12"/><path d="M20 4 8.12 15.88"/><circle cx="6" cy="18" r="3"/><path d="M14.8 14.8 20 20"/>',
  calendario: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  clima: '<path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M16 14v6"/><path d="M8 14v6"/><path d="M12 16v6"/>',
  carro: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
  documento: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  justicia: '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
  escuela: '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
  voto: '<path d="m9 12 2 2 4-4"/><path d="M5 7c0-1.1.9-2 2-2h10a2 2 0 0 1 2 2v12H5V7Z"/><path d="M22 19H2"/>',
  brote: '<path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/>',
  campo: '<path d="M2 22 16 8"/><path d="M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/><path d="M7.47 8.53 9 7l1.53 1.53a3.5 3.5 0 0 1 0 4.94L9 15l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/><path d="M11.47 4.53 13 3l1.53 1.53a3.5 3.5 0 0 1 0 4.94L13 11l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/><path d="M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4Z"/>'
};
export const ico = (n) => `<svg class="icono" viewBox="0 0 24 24" aria-hidden="true">${ICONOS[n]}</svg>`;

// Sello: fuente · fecha. El mismo componente para todo dato de la app.
const CORTOS = { 'Banco de Guatemala': 'Banguat', 'Superintendencia de Bancos': 'SIB', 'Ministerio de Energía y Minas': 'MEM', 'Ministerio de Finanzas': 'Minfin', 'Instituto Nacional de Estadística': 'INE' };
export function fuenteCorta(f) {
  const c = String(f).split(/ \(|, /)[0].trim();
  return CORTOS[c] || c;
}
export function sello(fuente, fecha, url) {
  const texto = esc(fuenteCorta(fuente)) + (fecha ? ', ' + esc(fecha) : '');
  const titulo = 'Fuente: ' + esc(fuente) + (fecha ? ', ' + esc(fecha) : '');
  return url
    ? `<a class="sello" href="${esc(url)}" target="_blank" rel="noopener" title="${titulo}">${texto}</a>`
    : `<span class="sello" title="${titulo}">${texto}</span>`;
}

// ─── Dólar ───
export const PERIODOS = { '7d': 'en 7 días', '1m': 'en 1 mes', '1a': 'en 1 año' };
export const RANGO_MINIMO = 0.02; // Q: el eje nunca muestra menos que esto, para no exagerar cambios chicos

export function cambioPeriodo(serie, periodo) {
  if (!serie || serie.length < 2) return '';
  const d = serie.at(-1).valor - serie[0].valor;
  if (Math.abs(d) < 0.0005) return `Sin cambio ${PERIODOS[periodo]}`;
  return `${d > 0 ? '+' : '−'}${q(Math.abs(d), 3)} ${PERIODOS[periodo]}`;
}

export function escalaGrafica(serie) {
  let min = Math.min(...serie.map((s) => s.valor));
  let max = Math.max(...serie.map((s) => s.valor));
  if (max - min < RANGO_MINIMO) {
    const centro = (max + min) / 2;
    min = centro - RANGO_MINIMO / 2; max = centro + RANGO_MINIMO / 2;
  } else {
    const pad = (max - min) * 0.1; min -= pad; max += pad;
  }
  return { min, max };
}

export function graficaSvg(serie, periodo = '1m') {
  if (!serie || serie.length < 2) return '<div class="grafica__vacia">Aún no hay suficientes días para la gráfica</div>';
  const { min, max } = escalaGrafica(serie);
  const pts = serie.map((s, k) => [(k / (serie.length - 1)) * 100, (1 - (s.valor - min) / (max - min)) * 100]);
  // Curva suave sin inventar picos: cada tramo se queda entre sus dos datos
  let linea = `M${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], m = ((x0 + x1) / 2).toFixed(2);
    linea += `C${m} ${y0.toFixed(2)} ${m} ${y1.toFixed(2)} ${x1.toFixed(2)} ${y1.toFixed(2)}`;
  }
  const valores = serie.map((s) => s.valor);
  const ult = pts.at(-1);
  return (
    `<figure class="grafica" aria-label="Gráfica del tipo de cambio del ${fechaCorta(serie[0].fecha)} al ${fechaCorta(serie.at(-1).fecha)}">` +
    '<div class="grafica__plano">' +
    `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="grafica__area" d="${linea}V112H0Z"/><path class="grafica__linea" d="${linea}"/></svg>` +
    `<span class="grafica__punto" style="top:${ult[1].toFixed(2)}%"></span></div>` +
    `<div class="grafica__x" aria-hidden="true"><span>${fechaMini(serie[0].fecha)}</span><span>${fechaMini(serie.at(-1).fecha)}</span></div>` +
    '</figure>' +
    `<p class="grafica__cambio">${cambioPeriodo(serie, periodo)}</p>` +
    `<p class="grafica__entre">Entre ${q(Math.min(...valores), 3)} y ${q(Math.max(...valores), 3)}</p>`
  );
}

function diaAnterior(iso) { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); }
export function textoCambio(d) {
  if (!d.ayer) return '';
  const contra = d.ayer.fecha === diaAnterior(d.fecha) ? 'ayer' : 'el ' + fechaMini(d.ayer.fecha);
  if (d.tendencia === 'igual') return 'Igual que ' + contra;
  return q(Math.abs(d.cambio), 4) + (d.cambio > 0 ? ' más' : ' menos') + ' que ' + contra;
}

export function tarjetaTipoCambio(d, hoy) {
  if (!d || !d.disponible) {
    return '<h2 class="etiqueta">Un dólar vale</h2><p class="texto-2 mt-sm">No pudimos cargar el dato. Consúltalo en <a href="https://www.banguat.gob.gt" target="_blank" rel="noopener">banguat.gob.gt</a>.</p>';
  }
  const cambio = textoCambio(d);
  const aviso = d.fecha === hoy ? '' : `<p class="tc__aviso">Último dato disponible: ${fechaCorta(d.fecha)}. Aún no hay dato de hoy.</p>`;
  const rango = (id, texto) => `<button class="rango${id === '1m' ? ' activo' : ''}" data-r="${id}" aria-pressed="${id === '1m'}">${texto}</button>`;
  return (
    '<h2 class="etiqueta">Un dólar vale</h2>' +
    `<div class="tc__valor">Q${d.valor.toFixed(2)}</div>` +
    (cambio ? `<p class="tc__cambio">${esc(cambio)}</p>` : '') +
    aviso +
    `<div id="grafica-tc">${graficaSvg(d.series?.['1m'], '1m')}</div>` +
    '<div class="tc__controles"><div class="segmentos" role="group" aria-label="Periodo de la gráfica">' + rango('7d', '7 días') + rango('1m', '1 mes') + rango('1a', '1 año') + '</div>' +
    `<button class="btn-redondo" id="btn-compartir-tc" aria-label="Compartir el precio del dólar">${ico('compartir')}</button></div>` +
    `<div class="sello-linea">${sello(d.fuente, fechaCorta(d.fecha), d.fuenteUrl)}<span class="meta">Referencia: ${q(d.valor, 4)}. El oficial está en <a href="${esc(d.fuenteUrl)}" target="_blank" rel="noopener">banguat.gob.gt</a></span></div>`
  );
}

export function notaConvertidor(d) {
  return `Con el tipo de cambio de referencia del ${fechaCorta(d.fecha)} (${q(d.valor, 4)}). Los bancos y las remesadoras usan su propia tasa.`;
}

// ─── Indicadores y dato del día ───
const ORDEN = ['inflacion', 'tasa-lider', 'remesas', 'combustibles', 'canasta-basica'];
const miles = (n) => n.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

function valorIndicador(clave, d) {
  if (clave === 'inflacion' || clave === 'tasa-lider') return conSigno(d.valor, 2) + '%';
  if (clave === 'remesas') return 'US$' + miles(d.valor);
  if (clave === 'combustibles') return q(d.regular);
  if (clave === 'canasta-basica') return q(d.urbana);
  return String(d.valor);
}
function detalleIndicador(clave, d) {
  if (clave === 'inflacion') return `Acumulada en el año: ${conSigno(d.acumulada, 2)}% · del mes: ${conSigno(d.mensual, 2)}%`;
  if (clave === 'remesas') return `Acumulado del año: US$${miles(d.acumuladoAnio)} millones (${((d.acumuladoAnio / d.acumuladoAnioAnterior - 1) * 100).toFixed(1)}% más que el año pasado)`;
  if (clave === 'combustibles') return `Superior ${q(d.superior)} · Diésel ${q(d.diesel)} por galón`;
  if (clave === 'canasta-basica') return `Área rural: ${q(d.rural)} por persona al mes`;
  if (clave === 'tasa-lider') return 'Sin cambios desde febrero de 2026';
  return '';
}

// Cada indicador con su dibujo: medidor, comparación o barras. Solo cifras que ya trae la fuente
function graficaIndicador(clave, d) {
  if (clave === 'inflacion') {
    const max = Math.max(8, Math.ceil(d.valor + 1)), x = (n) => ((Math.min(Math.max(n, 0), max) / max) * 100).toFixed(1);
    return `<div class="medidor" role="img" aria-label="${conSigno(d.valor, 2)}%. La meta del Banguat va de 3% a 5%"><span class="medidor__meta" style="left:${x(3)}%;width:${x(2)}%"></span><span class="medidor__aguja" style="left:${x(d.valor)}%"></span></div><div class="medidor__eje"><span>0%</span><span>Meta: 3% a 5%</span><span>${max}%</span></div>`;
  }
  if (clave === 'remesas') return barrasH([{ nombre: 'Este año', valor: d.acumuladoAnio, texto: 'US$' + miles(d.acumuladoAnio) }, { nombre: 'Mismos meses, año pasado', valor: d.acumuladoAnioAnterior, texto: 'US$' + miles(d.acumuladoAnioAnterior), neutra: true }]);
  if (clave === 'combustibles') return barrasH([{ nombre: 'Regular', valor: d.regular, texto: q(d.regular) }, { nombre: 'Superior', valor: d.superior, texto: q(d.superior), neutra: true }, { nombre: 'Diésel', valor: d.diesel, texto: q(d.diesel), neutra: true }]);
  if (clave === 'canasta-basica') return barrasH([{ nombre: 'Urbana', valor: d.urbana, texto: q(d.urbana) }, { nombre: 'Rural', valor: d.rural, texto: q(d.rural), neutra: true }]);
  return `<p class="fila__detalle">${esc(detalleIndicador(clave, d))}</p>`;
}

export function indicadoresHtml(resp) {
  if (!resp || !resp.indicadores) return '<p class="texto-2">No pudimos cargar los indicadores.</p>';
  let html = '';
  for (const clave of ORDEN) {
    const d = resp.indicadores[clave];
    if (!d) continue;
    const periodo = /^[A-Za-zñ]+ \d{4}$/.test(d.periodo) ? d.periodo : '';
    const sub = [periodo, d.unidad === '%' ? '' : d.unidad].filter(Boolean).join(' · ');
    html +=
      `<div class="fila indicador">` +
      `<div class="fila__nombre">${esc(d.nombre)}</div><div class="dato dato--grande">${valorIndicador(clave, d)}</div>` +
      (sub ? `<div class="meta">${esc(sub)}</div>` : '') +
      graficaIndicador(clave, d) +
      `<div class="sello-linea">${sello(d.fuente, fechaCorta(d.fecha), d.url)}${d.viejo ? `<span class="meta">Es el ${esc(d.etiqueta)}; aún no hay uno más reciente</span>` : ''}</div>` +
      `<details class="desplegable"><summary>¿Qué significa esto? ${ico('abajo')}</summary>${clave === 'tasa-lider' ? '' : `<p>${esc(detalleIndicador(clave, d))}.</p>`}<p>${esc(d.significado)}</p></details>` +
      '</div>';
  }
  return `<div class="filas">${html}</div>`;
}

export function datoDelDiaHtml(resp) {
  if (!resp || !resp.dato) return '<h2 class="etiqueta">Dato del día</h2><p class="texto-2 mt-sm">Hoy no hay dato disponible</p>';
  const d = resp.dato;
  return (
    '<h2 class="etiqueta">Dato del día</h2>' +
    `<div class="dato__titulo">${esc(d.titulo)}</div>` +
    `<p class="dato__texto">${esc(d.texto)}</p>` +
    `<div class="sello-linea">${sello(d.fuente, resp.fecha ? fechaCorta(resp.fecha) : '')}<span class="meta">Cálculo propio con datos de ${esc(d.fuente)}</span></div>`
  );
}

// ─── Noticias ───
// Tema por puntos: cada palabra en el titular vale 2 y en el resumen 1; gana el tema con más puntos.
// Antes ganaba el primer tema de la lista que coincidiera y, por ejemplo, "café ... Banguat explica"
// salía como Bancos. Mencionar al Banguat como fuente ya no cuenta como tema de bancos.
export const TEMAS = [
  ['Comercio', 'barco', ['exportaci', 'importaci', 'arancel', 'comercio exterior', 'puerto', 'aduana', 'tratado', 'café', 'cafe', 'azúcar', 'banano', 'cardamomo', 'vestuario', 'maquila']],
  ['Combustibles', 'gasolina', ['gasolin', 'diésel', 'diesel', 'combustible', 'petróleo', 'petrolera', 'crudo', 'gas propano']],
  ['Energía', 'gasolina', ['energía', 'electricidad', 'tarifa eléctrica', 'hidroeléctrica']],
  ['Dólar', 'billete', ['dólar', 'dolar', 'tipo de cambio', 'divisa', 'cambiari']],
  ['Remesas', 'enviar', ['remesa', 'migrante', 'deportad']],
  ['Bancos y crédito', 'banco', ['banco', 'bancari', 'superintendencia de bancos', ' sib', 'crédito', 'credito', 'préstamo', 'prestamo', 'tarjeta de crédito', 'tasa de interés', 'tasa líder', 'junta monetaria', 'intendente']],
  ['Precios', 'carrito', ['inflaci', 'precio', 'canasta', 'ipc', 'costo de vida', 'tortilla', 'maíz']],
  ['Empleo', 'maletin', ['empleo', 'trabajo', 'trabajar', 'salario', 'sueldo', 'desempleo', 'igss', 'pensión', 'pensiones', 'jornada', 'laboral']],
  ['Impuestos y gobierno', 'recibo', ['impuesto', ' sat ', 'tributar', 'política fiscal', 'déficit', 'evasión', 'presupuesto', 'deuda pública', 'minfin', 'mineco']],
  ['Empresas', 'fabrica', ['empresa', 'microempresa', 'emprend', 'planta', 'fábrica', 'industria', 'negocio', 'pyme', 'productiv']],
  ['Mercados', 'mercado', ['wall street', 'bolsa', 'acciones', 'reserva federal', ' fed ', ' bce ', 'inversor', 'mercados']],
  ['Tecnología', 'chip', ['inteligencia artificial', ' ia ', 'tecnolog', 'digital', 'cripto', 'bitcoin']],
  ['Vivienda', 'casa', ['vivienda', 'alquiler', 'hipotec', 'inmobiliari', 'ladrillo']],
  ['Agro', 'campo', ['agrícola', 'agricult', 'cosecha', 'productores', 'ganader']],
  ['Salud', 'salud', ['salud', 'vacuna', 'farmac', 'hospital', 'médic']],
  ['Clima', 'clima', ['lluvia', 'clima', 'insivumeh', 'frente frío', 'bajas temperaturas', 'tormenta', 'huracán', 'sismo', 'temblor', 'terremoto', 'volcán', 'conred', 'helada']],
  ['Tránsito', 'carro', ['tránsito', 'carretera', 'ruta al', 'ruta inter', 'kilómetro', 'bloqueo', 'carril', 'vehículo', 'provial', 'transmetro', 'accidente', 'choque', 'motorista']],
  ['Trámites y servicios', 'documento', ['renap', ' dpi', 'pasaporte', 'licencia de conducir', 'boleto de ornato', 'trámite', 'irtra', 'horario', 'asueto', 'feriado', 'reservacion', 'impuesto de circulación']],
  ['Educación', 'escuela', ['mineduc', 'escuela', 'colegio', 'clases', 'maestro', 'magisterio', 'estudiante', 'universidad', 'usac']],
  ['Justicia y seguridad', 'justicia', [' mp ', 'fiscal ', 'juez', 'jueza', 'juicio', 'condena', 'tribunal', 'corte suprema', 'corte de constitucionalidad', 'ministerio público', 'pnc', 'captura', 'atentado', 'extorsi', 'inmunidad', 'sentencia']],
  ['Política', 'voto', [' tse', 'elecci', 'partido', 'candidat', 'congreso', 'diputad', 'arévalo', 'presidente', 'gobierno', 'alcalde']]
];
export function temaNoticia(n, seccion = n.seccion) {
  const titulo = ` ${n.titulo} `.toLowerCase();
  const resumen = ` ${n.resumen ?? ''} ${n.afecta ?? ''} `.toLowerCase();
  let mejor = null, puntos = 0;
  for (const tema of TEMAS) {
    let p = 0;
    for (const k of tema[2]) { if (titulo.includes(k)) p += 2; if (resumen.includes(k)) p += 1; }
    if (p > puntos) { mejor = tema; puntos = p; }
  }
  if (mejor) return { nombre: mejor[0], icono: mejor[1] };
  return seccion === 'mundo' || ['El País', 'DW', 'BBC Mundo'].includes(n.medio) ? { nombre: 'Mundo', icono: 'mundo' } : { nombre: 'Guatemala', icono: 'pin' };
}

// ─── Fotos ───
// Son del tema, no del hecho: en las noticias siempre dicen "Foto ilustrativa". Cada foto sale una sola vez
// por lista, y las noticias de muertes o violencia van sin foto.
const FOTOS_TEMA = {
  Comercio: ['puerto', 'cafe'], Combustibles: ['gasolinera'], Energía: ['energia'], Dólar: ['dolares', 'billetes'], Remesas: ['billetes', 'dolares'],
  'Bancos y crédito': ['tarjeta', 'ahorro'], Precios: ['mercado'], Empleo: ['sexta'], 'Impuestos y gobierno': ['calculadora', 'papeles'], Empresas: ['ciudad', 'sexta'],
  Mercados: ['bolsa'], Tecnología: ['redes'], Vivienda: ['techos'], Agro: ['campo', 'cafe'], Salud: ['salud'], Clima: ['nubes'], Tránsito: ['carretera'],
  'Trámites y servicios': ['papeles'], Educación: ['aula', 'cuaderno'], 'Justicia y seguridad': ['justicia'], Política: ['bandera'], Mundo: ['tierra', 'redes'], Guatemala: ['volcanes', 'ciudad']
};
const SIN_FOTO = /muert|muere|murió|falleci|asesin|homicid|femicid|cadáver|víctima|tragedia|masacre|herid|atentado|secuestr|violaci|desaparecid|guerra|bombarde/i;
export function fotoNoticia(n, seccion, usadas = new Set()) {
  if (SIN_FOTO.test(n.titulo)) return null;
  const id = (FOTOS_TEMA[temaNoticia(n, seccion).nombre] ?? []).find((f) => !usadas.has(f));
  if (id) usadas.add(id);
  return id ?? null;
}
const creditoFoto = (f) => `<a href="https://unsplash.com/photos/${f.pagina}" target="_blank" rel="noopener">${esc(f.autor)}</a>, Unsplash`;
export const miniatura = (id) => `<img class="foto-mini" src="/fotos/${id}-c.webp" width="240" height="240" alt="" loading="lazy" decoding="async">`;
export function fotoHtml(id, { pie = true, ilustrativa = false } = {}) {
  const f = FOTOS[id];
  return `<figure class="foto"><img src="/fotos/${id}.webp" width="880" height="587" alt="${esc(f.alt)}" loading="lazy" decoding="async">` +
    (pie ? `<figcaption>${ilustrativa ? 'Foto ilustrativa: ' : f.lugar ? `<span>${esc(f.lugar)}</span> Foto: ` : 'Foto: '}${creditoFoto(f)}</figcaption>` : '') + '</figure>';
}
// Foto ancha: en el celular va la normal y en pantallas grandes una más panorámica
export function portadaFoto(id, primera = false) {
  const f = FOTOS[id];
  return `<figure class="foto foto--ancha"><picture><source media="(min-width: 900px)" srcset="/fotos/${id}-g.webp" width="1600" height="640"><img src="/fotos/${id}.webp" width="880" height="587" alt="${esc(f.alt)}" ${primera ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture>` +
    `<figcaption>${f.lugar ? `<span>${esc(f.lugar)}</span> ` : ''}Foto: ${creditoFoto(f)}</figcaption></figure>`;
}
export const FOTOS_DEL_DIA = ['atitlan', 'antigua', 'tikal', 'volcanes', 'muelle', 'fuego', 'antigua-noche', 'atitlan-sol', 'tikal-amanecer'];
export const fotoDelDia = (hoy) => FOTOS_DEL_DIA[Math.floor(Date.parse(hoy + 'T12:00:00Z') / 86400_000) % FOTOS_DEL_DIA.length];

// La cifra del titular, si trae una clara (porcentaje, dinero o miles). Se enseña en grande a la izquierda.
// Los años, las edades y las fechas no cuentan. Si el titular empieza con la cifra, el resto sigue la frase.
export function cifraTitular(titulo) {
  const t = String(titulo).replace(/[\u00a0\u202f]/g, ' ');
  const NUM = '\\d{1,3}(?:[ .,]\\d{3})+|\\d+(?:[.,]\\d+)?';
  const m =
    new RegExp(`(?:US\\$|Q|\\$) ?(?:${NUM})(?: (?:mil|millones))?(?![\\d.,]\\d)`).exec(t) ??
    new RegExp(`(?:${NUM}) ?%`).exec(t) ??
    /\d{1,3}(?:[ .,]\d{3})+(?: millones)?|\d+(?:[.,]\d+)? (?:mil|millones)(?![a-záéíóú])/.exec(t);
  if (!m) return null;
  const miles = /^(\d{1,3})[ .,]000$/.exec(m[0]);
  const corto = (miles ? miles[1] + ' mil' : m[0]).replace(/ millones$/, ' M').replace(/^(US\$|Q|\$) /, '$1');
  if (corto.length > 9) return null;
  const antes = t.slice(0, m.index), resto = t.slice(m.index + m[0].length).trim();
  const mas = /^(?:más de|unos|unas|casi)? ?$/i.exec(antes);
  const sigue = mas && resto.length > 15 && /^[a-záéíóúñ]/.test(resto);
  return { cifra: (sigue && /^más de/i.test(antes) ? '+' : '') + corto, texto: sigue ? resto : null };
}

function titular(n) {
  const c = cifraTitular(n.titulo);
  const enlace = `<a href="${esc(n.enlace)}" target="_blank" rel="noopener"${c?.texto ? ` aria-label="${esc(n.titulo)}"` : ''}>${esc(c?.texto ?? n.titulo)}</a>`;
  return { cifra: c ? `<span class="dato" aria-hidden="true">${esc(c.cifra)}</span>` : '', enlace };
}

// La primera de cada sección trae el resumen a la vista; las demás lo abren al tocar
export function tarjetaNoticia(n, seccion, grande = true, usadas = new Set()) {
  const t = titular(n);
  const cuerpo =
    (n.resumen ? `<p class="noticia__resumen">${esc(n.resumen)}</p>` : '') +
    (n.afecta ? `<p class="noticia__afecta"><strong>¿Cómo te afecta?</strong> ${esc(n.afecta)}</p>` : '') +
    (n.resumen ? '<p class="meta mt-sm">Resumen automático</p>' : '') +
    '<div class="noticia__acciones">' +
    `<a class="btn-texto" href="${esc(n.enlace)}" target="_blank" rel="noopener">Leer en ${esc(n.medio)}</a>` +
    `<button class="btn-texto" data-compartir="1" data-titulo="${esc(n.titulo)}" data-medio="${esc(n.medio)}" data-enlace="${esc(n.enlace)}">Compartir</button></div>`;
  const cab =
    `${t.cifra}<div><h3 class="titular">${t.enlace}</h3><div class="sello-linea">${sello(n.medio, n.fecha ? fechaCorta(n.fecha.slice(0, 10)) : '')}<span class="meta">${temaNoticia(n, seccion).nombre}</span></div></div>`;
  const foto = grande || !t.cifra ? fotoNoticia(n, seccion, usadas) : null;
  return (
    `<article class="noticia${grande ? ' noticia--grande' : ''}">${foto && grande ? fotoHtml(foto, { ilustrativa: true }) : ''}<div class="${t.cifra ? 'con-dato' : foto && !grande ? 'con-foto' : ''}">${cab}${foto && !grande ? miniatura(foto) : ''}</div>` +
    (grande ? cuerpo : `<details class="desplegable"><summary>${n.resumen ? 'Ver resumen' : 'Leer o compartir'} ${ico('abajo')}</summary><div>${cuerpo}</div></details>`) +
    '</article>'
  );
}

export const SECCIONES_NOTICIAS = [
  ['avisos', 'Avisos para tu día', 'Avisos'],
  ['guatemala', 'Guatemala', 'Guatemala'],
  ['dinero', 'Dinero y economía', 'Dinero'],
  ['mundo', 'Mundo', 'Mundo']
];

function horaGuatemala(iso) {
  const d = new Date(Date.parse(iso) - 6 * 3600_000);
  return Number.isNaN(d.getTime()) ? '' : `${d.getUTCHours()}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
}

export function noticiasHtml(resp) {
  if (!resp || !resp.disponible) {
    return { fecha: '', contenido: '<div class="vacio"><h2 class="vacio__titulo">Aún no hay noticias de hoy</h2><p class="vacio__texto">Se actualizan a las 6:00, a las 12:00 y a las 18:00. Vuelve en un rato.</p></div>' };
  }
  const hay = SECCIONES_NOTICIAS.filter(([id]) => resp[id]?.length);
  const nav = hay.length > 1 ? '<nav class="subnav" aria-label="Temas de Noticias">' + hay.map(([id, , corto]) => `<a href="#n-${id}">${corto}</a>`).join('') + '</nav>' : '';
  const usadas = new Set();
  const cuerpo = hay.map(([id, nombre]) => `<h2 class="titulo-seccion" id="n-${id}">${nombre}</h2>` + resp[id].map((n, i) => tarjetaNoticia(n, id, i === 0, usadas)).join('')).join('');
  const hora = resp.generado ? horaGuatemala(resp.generado) : '';
  return { fecha: 'Actualizado el ' + fechaCorta(resp.fecha) + (hora ? ` a las ${hora}` : ''), contenido: cuerpo ? nav + cuerpo : '<p class="texto-2">Hoy no encontramos noticias.</p>' };
}

// Una de cada sección primero y luego las que siguen; los días viejos solo traen guatemala y mundo
export function principales(resp, n = 4) {
  const orden = ['guatemala', 'avisos', 'dinero', 'mundo'].map((s) => (resp?.[s] ?? []).map((x) => ({ ...x, seccion: s })));
  const lista = [];
  for (let i = 0; lista.length < n && orden.some((s) => s[i]); i++) for (const s of orden) if (s[i]) lista.push(s[i]);
  return lista.slice(0, n);
}

export function titularesHtml(resp) {
  const lista = resp?.disponible ? principales(resp) : [];
  if (!lista.length) return '';
  const usadas = new Set();
  return (
    '<h2 class="titulo-seccion">Noticias</h2><div class="titulares">' +
    lista.map((n, i) => {
      const t = titular(n), grande = i === 0;
      const foto = grande || !t.cifra ? fotoNoticia(n, n.seccion, usadas) : null;
      return `<article class="noticia${grande ? ' noticia--grande' : ''}">${foto && grande ? fotoHtml(foto, { ilustrativa: true }) : ''}<div class="${t.cifra ? 'con-dato' : foto && !grande ? 'con-foto' : ''}">${t.cifra}<div><h3 class="titular">${t.enlace}</h3><div class="sello-linea">${sello(n.medio, n.fecha ? fechaCorta(n.fecha.slice(0, 10)) : '')}</div></div>${foto && !grande ? miniatura(foto) : ''}</div></article>`;
    }).join('') +
    `</div><a class="btn-texto" href="#noticias">Ver todas con resumen${ico('adelante')}</a>`
  );
}

// ─── Fechas: bancos, pagos, asuetos, clases, salario y teléfonos ───
const selloDe = (x) => sello(x.fuente, fechaCorta(x.fechaFuente), x.url);
const rango = (x) => (x.hasta ? `${fechaMini(x.fecha)} al ${fechaMini(x.hasta)}` : fechaDia(x.fecha));

// Bancos: un círculo por día. Lleno = abren, mitad = medio día, equis = cerrados, gris = fin de semana
const DIAS_LARGOS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const diaLargo = (iso) => DIAS_LARGOS[new Date(iso + 'T12:00:00Z').getUTCDay()];
const MARCAS = {
  normal: '<circle class="b-si" cx="21" cy="21" r="19"/><path class="b-visto" d="m14 21.5 5 5 9.5-10.5"/>',
  mediodia: '<circle class="b-suave" cx="21" cy="21" r="19"/><path class="b-si" d="M21 2a19 19 0 0 0 0 38z"/>',
  posible: '<circle class="b-suave" cx="21" cy="21" r="19"/><path class="b-duda" d="M16.5 17a4.5 4.5 0 1 1 6.6 4c-1.5.8-2.1 1.6-2.1 3M21 28.5v.1"/>',
  cerrado: '<circle class="b-no" cx="21" cy="21" r="19"/><path class="b-equis" d="m15 15 12 12M27 15 15 27"/>',
  finde: '<circle class="b-finde" cx="21" cy="21" r="19"/>'
};
const TITULO_BANCO = { normal: 'Bancos abiertos hoy', mediodia: 'Hoy cierran a mediodía', posible: 'Hoy podrían cerrar', cerrado: 'Bancos cerrados hoy', finde: 'Horario de fin de semana' };
const AVISO_BANCO = { mediodia: 'medio día', posible: 'podrían cerrar', cerrado: 'cerrados' };
const LEYENDA_BANCO = { normal: 'horario normal', mediodia: 'cierran a mediodía', posible: 'podrían cerrar', cerrado: 'cerrados', finde: 'fin de semana' };
export const semanaHtml = (cal) =>
  '<ol class="semana">' + cal.semana.map((d) => {
    const [dia, num] = fechaDia(d.fecha).split(' ');
    return `<li><svg viewBox="0 0 42 42" aria-hidden="true">${MARCAS[d.estado]}</svg><b>${num}</b><span>${dia}</span><span class="visualmente-oculto">: ${LEYENDA_BANCO[d.estado]}</span></li>`;
  }).join('') + '</ol>';
function avisoSemana(cal) {
  const f = cal.semana.slice(1).filter((d) => AVISO_BANCO[d.estado]).map((d) => `El ${diaLargo(d.fecha)}, ${AVISO_BANCO[d.estado]}.`);
  return f.length ? f.join(' ') : 'Sin cierres en los próximos 7 días.';
}

const fechaDato = (x) => { const [, num, mes] = fechaDia(x.fecha).split(' '); return `<span class="dato">${num} ${mes}</span>`; };

// esHoy: una página guardada puede verse otro día; entonces el título lleva la fecha en vez de "hoy"
export function agendaHtml(cal, esHoy = true) {
  if (!cal) return '<h2 class="titulo-seccion">Bancos</h2><p class="texto-2 mt-sm">No pudimos cargar las fechas.</p>';
  const hoy = cal.semana[0];
  const otras = cal.proximas.filter((x) => x.tipo !== 'banco');
  return (
    `<h2 class="titulo-seccion">${esHoy ? TITULO_BANCO[hoy.estado] : `Bancos desde el ${fechaDia(hoy.fecha)}`}</h2>` +
    `<p class="texto-2">${avisoSemana(cal)}</p>` +
    semanaHtml(cal) +
    (otras.length
      ? '<h2 class="titulo-seccion">Fechas que vienen</h2><ul class="agenda">' + otras.map((x) => `<li class="con-dato">${fechaDato(x)}<span>${esc(x.titulo)}</span></li>`).join('') + '</ul>'
      : '') +
    `<a class="btn-texto" href="#fechas">Ver calendario y fuentes${ico('adelante')}</a>`
  );
}

export function bancosHtml(cal) {
  const avisos = cal.semana.filter((d) => d.estado !== 'normal' && d.estado !== 'finde');
  return (
    semanaHtml(cal) + (avisos.length ? '<div class="filas mt-lg">' : '') +
    avisos.map((d) => `<div class="fila con-dato">${fechaDato(d)}<div><div class="fila__nombre">${esc(d.titulo)}</div><p class="fila__detalle">${esc(d.detalle)}</p>${d.fuente ? `<div class="sello-linea">${selloDe(d)}</div>` : ''}</div></div>`).join('') + (avisos.length ? '</div>' : '') +
    '<p class="texto-2 mt-md">La hora cambia según la agencia. Confirma con tu banco antes de ir.</p>' +
    (cal.bancosNota ? `<details class="desplegable"><summary>Sobre el calendario bancario ${ico('abajo')}</summary><p class="texto-2">${esc(cal.bancosNota)}</p></details>` : '')
  );
}

// Calendario por meses: se desliza de lado. Cada tipo tiene color y forma distintos
const MESES_LARGOS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const NOMBRE_TIPO = { banco: 'Cierre de bancos', asueto: 'Asueto', pago: 'Pago', clases: 'Clases' };
export function mesesHtml(cal) {
  const marcas = {};
  const marcar = (iso, tipo, titulo) => { (marcas[iso] ??= { tipo, titulos: [] }).titulos.push(titulo); };
  for (const d of cal.semana) if (d.fuente) marcar(d.fecha, 'banco', d.titulo);
  for (const a of cal.asuetos.dias) marcar(a.fecha, 'asueto', a.titulo);
  for (const p of cal.pagos) marcar(p.fecha, 'pago', p.titulo);
  for (const c of cal.clases) {
    const fin = new Date((c.hasta ?? c.fecha) + 'T12:00:00Z');
    for (const d = new Date(c.fecha + 'T12:00:00Z'); d <= fin; d.setUTCDate(d.getUTCDate() + 1)) marcar(d.toISOString().slice(0, 10), 'clases', c.titulo);
  }
  const ultima = Object.keys(marcas).sort().at(-1) ?? cal.hoy;
  let [anio, mes] = cal.hoy.split('-').map(Number);
  let html = '';
  while (`${anio}-${String(mes).padStart(2, '0')}` <= ultima.slice(0, 7)) {
    const pre = `${anio}-${String(mes).padStart(2, '0')}-`;
    const vacios = (new Date(pre + '01T12:00:00Z').getUTCDay() + 6) % 7;
    const total = new Date(Date.UTC(anio, mes, 0)).getUTCDate();
    let dias = '<i></i>'.repeat(vacios);
    for (let n = 1; n <= total; n++) {
      const iso = pre + String(n).padStart(2, '0'), m = marcas[iso];
      const clases = [m ? 'dia--' + m.tipo : '', iso === cal.hoy ? 'dia--hoy' : '', iso < cal.hoy ? 'dia--pasado' : ''].filter(Boolean).join(' ');
      dias += `<span${clases ? ` class="${clases}"` : ''}${m ? ` title="${esc(m.titulos.join('. '))}"` : ''}>${n}</span>`;
    }
    const lista = Object.entries(marcas).filter(([iso]) => iso.startsWith(pre)).sort();
    const vistos = new Set();
    const notas = lista.flatMap(([iso, m]) => m.titulos.filter((t) => !vistos.has(t) && vistos.add(t)).map((t) => `<li><b>${Number(iso.slice(8))}</b> ${esc(t)}</li>`)).join('');
    html += `<section class="mes"><h3 class="titulo-tarjeta">${MESES_LARGOS[mes - 1]} ${anio}</h3><div class="mes__dias"><b>L</b><b>M</b><b>M</b><b>J</b><b>V</b><b>S</b><b>D</b>${dias}</div>${notas ? `<ul class="mes__notas">${notas}</ul>` : '<p class="texto-2 mt-md">Sin fechas marcadas</p>'}</section>`;
    if (++mes > 12) { mes = 1; anio++; }
  }
  const leyenda = Object.entries(NOMBRE_TIPO).map(([t, nombre]) => `<span><i class="marca-dia dia--${t}"></i>${nombre}</span>`).join('');
  return `<div class="leyenda">${leyenda}</div><div class="meses" tabindex="0" role="region" aria-label="Calendario por mes, se desliza de lado">${html}</div>`;
}

export function especialesHtml(cal) {
  return cal.especiales.map((e) =>
    `<div class="tarjeta mt-md"><h3 class="titulo-tarjeta">${esc(e.titulo)}</h3><ul class="puntos">${e.puntos.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` +
    `<div class="sello-linea">${selloDe(e)}<span class="meta">${esc(e.meta)}</span></div></div>`
  ).join('');
}

const FOTO_ASUETO = {
  'Año Nuevo': 'cohetes', 'Jueves Santo': 'alfombra', 'Viernes Santo': 'aserrin', 'Día del Trabajo': 'cafe', 'Día de la Independencia': 'bandera',
  'Día de la Revolución': 'ciudad', 'Día de Todos los Santos': 'flores', Nochebuena: 'luces', Navidad: 'navidad'
};
const filasFecha = (lista, conSello, fotos) => '<div class="filas">' + lista.map((x) =>
  `<div class="fila con-dato${fotos ? ' con-dato--foto' : ''}">${fechaDato(x)}<div><div class="fila__nombre">${esc(x.titulo)}</div><p class="fila__detalle">${[x.hasta ? rango(x) : x.titulo.toLowerCase().startsWith(diaLargo(x.fecha)) ? '' : diaLargo(x.fecha).replace(/^./, (c) => c.toUpperCase()), esc(x.detalle ?? '')].filter(Boolean).join('. ')}</p>${conSello ? `<div class="sello-linea">${selloDe(x)}</div>` : ''}</div>${fotos?.[x.titulo] ? miniatura(fotos[x.titulo]) : ''}</div>`
).join('') + '</div>';

const sinFechas = '<p class="texto-2">Todavía no tenemos las próximas fechas.</p>';
export const pagosHtml = (cal) => (cal.pagos.length ? filasFecha(cal.pagos, true) : sinFechas);
export const asuetosHtml = (cal) => (cal.asuetos.dias.length ? filasFecha(cal.asuetos.dias, false, FOTO_ASUETO) + `<div class="sello-linea">${selloDe(cal.asuetos)}</div><p class="texto-2 mt-sm">${esc(cal.asuetos.nota)}</p>` : sinFechas);
export const clasesHtml = (cal) => (cal.clases.length ? filasFecha(cal.clases) + `<div class="sello-linea">${selloDe(cal.clasesFuente)}</div>` : sinFechas);

// Barras horizontales con su cifra al lado. La primera va en acento y las demás en neutro
export function barrasH(filas, max = Math.max(...filas.map((f) => f.valor))) {
  return '<div class="barrash">' + filas.map((f) => `<div class="barrash__fila"><span>${esc(f.nombre)}</span><span class="barrash__riel"><i class="${f.neutra ? 'parte--base' : 'parte--acento'}" style="width:${((f.valor / max) * 100).toFixed(1)}%"></i></span><span class="barrash__valor">${f.texto}</span></div>`).join('') + '</div>';
}

export function salarioHtml(cal) {
  const s = cal.salario;
  const max = Math.max(...s.filas.flatMap((f) => [f.guatemala, f.resto]));
  return (
    '<div class="tarjeta">' +
    s.filas.map((f) => `<h3 class="salario__act">${esc(f.actividad)}</h3>` + barrasH([{ nombre: 'Depto. de Guatemala', valor: f.guatemala, texto: q(f.guatemala) }, { nombre: 'Resto del país', valor: f.resto, texto: q(f.resto), neutra: true }], max)).join('') +
    `<p class="texto-2 mt-md">${esc(s.nota)} ${cal.hoy < s.desde ? 'Rige' : 'Vigente'} desde el ${fechaCorta(s.desde)}.</p><div class="sello-linea">${selloDe(s)}</div></div>`
  );
}

export function telefonosHtml(cal) {
  const t = cal.telefonos;
  return (
    '<div class="filas telefonos">' + t.lista.map((x) => `<a class="fila con-dato" href="tel:${esc(x.numero)}"><span class="dato">${esc(x.numero)}</span><span class="fila__nombre">${esc(x.nombre)}</span></a>`).join('') +
    `</div><div class="sello-linea">${selloDe(t)}<span class="meta">Toca un número para llamar</span></div>`
  );
}

export function fechasHtml(cal) {
  if (!cal) return '<p class="texto-2">No pudimos cargar las fechas. Inténtalo de nuevo con conexión.</p>';
  const h = (id, texto) => `<h2 class="titulo-seccion" id="${id}">${texto}</h2>`;
  return (
    h('f-calendario', 'Calendario') + mesesHtml(cal) +
    '<div class="columnas"><div class="col">' +
    h('f-bancos', 'Bancos en los próximos 7 días') + bancosHtml(cal) + especialesHtml(cal) +
    h('f-pagos', 'Pagos e impuestos') + pagosHtml(cal) +
    '</div><div class="col">' +
    h('f-asuetos', `Asuetos ${cal.asuetos.anio}`) + asuetosHtml(cal) +
    h('f-clases', 'Clases') + clasesHtml(cal) +
    h('f-salario', `Salario mínimo ${cal.salario.anio}`) + salarioHtml(cal) +
    h('f-telefonos', 'Teléfonos de emergencia') + telefonosHtml(cal) +
    '</div></div>'
  );
}

// ─── Invertir ───
export function opcionesHtml(tipos) {
  const nivel = (r) => (r.includes('alto') ? 'alto' : r.includes('medio') ? 'medio' : 'bajo');
  const lista = (xs) => xs.map((p) => `<li>${esc(p)}</li>`).join('');
  return '<div class="filas">' + tipos.map((t) =>
    '<details class="fila opcion">' +
    `<summary><span class="fila__nombre">${esc(t.nombre)}</span><span class="opcion__riesgo"><i class="punto punto--${nivel(t.riesgo)}"></i>Riesgo ${esc(t.riesgo)}</span>${ico('abajo')}</summary>` +
    `<p class="opcion__que">${esc(t.queEs)}</p>` +
    `<dl class="datos"><dt>Desde</dt><dd>${esc(t.desde)}</dd><dt>Plazo</dt><dd>${esc(t.plazo)}</dd><dt>Riesgo</dt><dd>${esc(t.riesgoExplicado)}</dd><dt>Liquidez</dt><dd>${esc(t.liquidez)}</dd><dt>Quién supervisa</dt><dd>${esc(t.supervisa)}</dd></dl>` +
    `<div class="pros-contras"><div><strong>A favor</strong><ul>${lista(t.pros)}</ul></div><div><strong>En contra</strong><ul>${lista(t.contras)}</ul></div></div>` +
    '</details>'
  ).join('') + '</div>';
}

function enlaceAfiliado(a) {
  if (!a || !a.url) return '';
  return `<a class="btn-afiliado" href="${esc(a.url)}" target="_blank" rel="sponsored noopener">${esc(a.texto || 'Abrir cuenta')}${ico('externo')}<span class="eti-patro">Enlace patrocinado</span></a>`;
}
// Si la "fuente" es una nota y no un nombre, el sello lleva el sitio y la nota va al lado
function selloTasa(f) {
  if (fuenteCorta(f.fuente).includes('.')) return sello(f.fuente, fechaCorta(f.fecha), f.url);
  const sitio = String(f.url).replace(/^https?:\/\/(www\.)?/, '').split('/')[0];
  return sello(sitio, fechaCorta(f.fecha), f.url) + `<span class="meta">${esc(f.fuente)}</span>`;
}
function filaTasa(f, colMonto) {
  const tasa = f.tasa === null ? '<span class="tasa tasa--na">Consultar con la entidad</span>' : `<span class="tasa">${pct(f.tasa)}</span><span class="tasa__tipo">${esc(f.tipoTasa || '')}</span>`;
  return (
    '<div class="fila">' +
    `<div class="fila__cab"><span class="fila__nombre">${esc(f.entidad)}</span><span class="fila__valor">${tasa}</span></div>` +
    `<p class="fila__detalle">${esc(f.producto)}${f[colMonto] && f[colMonto] !== '—' ? ' · ' + esc(f[colMonto]) : ''}</p>` +
    `<div class="sello-linea">${selloTasa(f)}${enlaceAfiliado(f.afiliado)}</div>` +
    '</div>'
  );
}

export function tasasHtml(d) {
  const plazo = d.tasasPlazoFijo.filas.slice().sort((a, b) => (b.tasa ?? -1) - (a.tasa ?? -1));
  const ahorro = d.tasasAhorro.filas.slice().sort((a, b) => b.tasa - a.tasa);
  const ref = d.referencia.tasaPromedioPlazo;
  return {
    notaPlazo: esc(d.tasasPlazoFijo.nota),
    plazo: '<div class="filas">' + plazo.map((f) => filaTasa(f, 'monto')).join('') + '</div>',
    notaAhorro: esc(d.tasasAhorro.nota),
    ahorro: '<div class="filas mt-md">' + ahorro.map((f) => filaTasa(f, 'saldo')).join('') + '</div>',
    isr: `${esc(d.avisoIsr)} Como referencia, el promedio de todos los depósitos a plazo del sistema fue ${pct(ref.valor)} en ${esc(ref.periodo.toLowerCase())}. ${esc(ref.nota)}<span class="sello-linea">${sello(ref.fuente, fechaCorta(ref.fecha), ref.url)}</span>`
  };
}

export function bonosHtml(b) {
  const plazos = b.plazos.map((p) => `<div class="bono"><span class="bono__plazo">${p.anios}${p.anios === 1 ? ' año' : ' años'}</span><span class="bono__tasa">${pct(p.tasa)}</span><span class="bono__vence">vence ${fechaCorta(p.vence)}</span></div>`).join('');
  return (
    '<div class="tarjeta">' +
    `<div class="bonos">${plazos}</div>` +
    `<dl class="datos"><dt>Mínimo</dt><dd>${q(b.minimo)}, luego múltiplos de ${q(b.multiplo)}; máximo ${q(b.maximoAnual)} al año</dd><dt>Intereses</dt><dd>${esc(b.pagoIntereses)}, ${esc(b.impuestos)}</dd><dt>Cómo se compran</dt><dd>${esc(b.comoComprar)}</dd></dl>` +
    `<div class="sello-linea">${sello(b.fuente, fechaCorta(b.fecha), b.url)}<span class="meta">Tasas de la emisión de abril de 2026; cada emisión puede cambiar. Información oficial en <a href="${esc(b.urlOficial)}" target="_blank" rel="noopener">minfin.gob.gt</a></span></div>` +
    '</div>'
  );
}

export function estafasHtml(n) {
  return '<div class="filas">' + n.senales.map((s) => `<div class="fila alerta">${ico('alerta')}<div><div class="alerta__titulo">${esc(s.titulo)}</div><p>${esc(s.texto)}</p></div></div>`).join('') + '</div>';
}
export function verificarHtml(n) {
  return '<div class="tarjeta"><ol class="verificar">' + n.verificar.map((v) => `<li>${esc(v.texto)} <a href="${esc(v.enlace)}" target="_blank" rel="noopener">${esc(v.etiqueta)}</a></li>`).join('') + '</ol></div>';
}

// Todo lo que el Worker mete en index.html, por id del elemento
export function contenidoPortada({ tipoCambio, indicadores, dato, noticias, inversiones, calendario, hoy }) {
  // la foto del día va primero; el resto de fotos se carga al bajar
  const piezas = { 'foto-del-dia': portadaFoto(fotoDelDia(hoy), true), 'foto-fechas': portadaFoto('alfombra'), 'foto-invertir': portadaFoto('cafe') };
  if (calendario) {
    piezas['card-agenda'] = agendaHtml(calendario);
    piezas['fechas-contenido'] = fechasHtml(calendario);
  }
  if (tipoCambio?.disponible) {
    piezas['card-tipo-cambio'] = tarjetaTipoCambio(tipoCambio, hoy);
    piezas['convertidor-nota'] = esc(notaConvertidor(tipoCambio));
  }
  if (indicadores) piezas['lista-indicadores'] = indicadoresHtml(indicadores);
  if (dato) piezas['card-dato-del-dia'] = datoDelDiaHtml(dato);
  if (noticias) {
    const n = noticiasHtml(noticias);
    piezas['noticias-fecha'] = esc(n.fecha);
    piezas['noticias-contenido'] = n.contenido;
    piezas['titulares-hoy'] = titularesHtml(noticias);
  }
  if (inversiones) {
    const t = tasasHtml(inversiones);
    piezas['lista-opciones'] = opcionesHtml(inversiones.tipos);
    piezas['tasas-nota'] = t.notaPlazo;
    piezas['tabla-plazo-fijo'] = t.plazo;
    piezas['ahorro-nota'] = t.notaAhorro;
    piezas['tabla-ahorro'] = t.ahorro;
    piezas['isr-nota'] = t.isr;
    piezas['card-bonos'] = bonosHtml(inversiones.bonos);
    piezas['lista-estafas'] = estafasHtml(inversiones.noEsInversion);
    piezas['lista-verificar'] = verificarHtml(inversiones.noEsInversion);
  }
  return piezas;
}
