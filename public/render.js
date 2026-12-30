// HTML de Hoy, Noticias, Fechas e Invertir. Lo usan el Worker (para que la página llegue con contenido y
// Google la lea) y el navegador (para actualizar sin recargar). Mismas funciones = mismo resultado.

import { FOTOS } from './fotos.js';
import { cuando, diasEntre } from './pagos.js';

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
// Con espacio fijo: la Q nunca queda sola al final de un renglón
export function q(n, dec = 2) {
  const p = n.toFixed(dec).split('.');
  p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return 'Q\u00a0' + p.join('.');
}
export function esc(s) {
  return String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
export const pct = (n) => (Math.round(n * 100) / 100).toFixed(2) + '%';
const conSigno = (n, dec) => (n < 0 ? '−' : '') + Math.abs(n).toFixed(dec);

// Íconos de línea (Lucide, trazo 1.5)
export const ICONOS = {
  campana: '<path d="M10.27 21a2 2 0 0 0 3.46 0"/><path d="M3.26 15.33A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.67C19.41 13.96 18 12.5 18 8A6 6 0 0 0 6 8c0 4.5-1.41 5.96-2.74 7.33"/>',
  mas: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  compartir: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98"/><path d="m15.41 6.51-6.82 3.98"/>',
  externo: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  atras: '<path d="m15 18-6-6 6-6"/>',
  adelante: '<path d="m9 18 6-6-6-6"/>',
  abajo: '<path d="m6 9 6 6 6-6"/>',
  via: '<path d="M2 21h20"/><path d="M9 3h6l5 18H4z"/><path d="M7 15h10M8 9h8"/>',
  carro: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9L18 10l-2.7-3.4A2 2 0 0 0 13.7 6H6.5a2 2 0 0 0-1.8 1.1L3 11v5c0 .6.4 1 1 1h1"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
  enchufe: '<path d="M12 22v-5"/><path d="M9 8V2M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8z"/>',
  nube: '<path d="M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.200"/><path d="M16 14v6M8 14v6M12 16v6"/>',
  reloj: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  tocar: '<path d="M7 4.5v15l12-7.5z"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  alerta: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  compartirIos: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="m16 6-4-4-4 4"/><path d="M12 2v13"/>',
  menu: '<circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/>'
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

export function tarjetaTipoCambio(d) {
  if (!d || !d.disponible) {
    return '<h2 class="titulo-seccion">Cómo va el dólar</h2><p class="texto-2 mt-sm">No pudimos cargar el dato. Consúltalo en <a href="https://www.banguat.gob.gt" target="_blank" rel="noopener">banguat.gob.gt</a>.</p>';
  }
  const rango = (id, texto) => `<button class="rango${id === '1m' ? ' activo' : ''}" data-r="${id}" aria-pressed="${id === '1m'}">${texto}</button>`;
  return (
    '<h2 class="titulo-seccion">Cómo va el dólar</h2>' +
    `<p class="lectura" id="lectura-tc"><b>${q(d.valor, 4)}</b> <span>${fechaDia(d.fecha)}</span></p>` +
    `<div id="grafica-tc">${graficaSvg(d.series?.['1m'], '1m')}</div>` +
    '<div class="tc__controles"><div class="segmentos" role="group" aria-label="Periodo de la gráfica">' + rango('7d', '7 días') + rango('1m', '1 mes') + rango('1a', '1 año') + '</div>' +
    `<button class="btn-redondo" id="btn-compartir-tc" aria-label="Compartir el precio del dólar">${ico('compartir')}</button></div>` +
    `<div class="sello-linea">${sello(d.fuente, fechaCorta(d.fecha), d.fuenteUrl)}<span class="meta">Dato de referencia: los bancos y las remesadoras usan su propia tasa. El oficial está en <a href="${esc(d.fuenteUrl)}" target="_blank" rel="noopener">banguat.gob.gt</a></span></div>`
  );
}

// El precio del dólar es el mismo convertidor: llega en US$1 y se escribe encima
export function convertidorHtml(d, hoy) {
  if (!d || !d.disponible) return '<p class="texto-2">No pudimos cargar el dólar. Consúltalo en <a href="https://www.banguat.gob.gt" target="_blank" rel="noopener">banguat.gob.gt</a>.</p>';
  const cambio = textoCambio(d);
  const campo = (id, nombre, valor) => `<label class="conv__lado"><span>${nombre}</span><input type="text" inputmode="decimal" autocomplete="off" id="${id}" value="${valor}"></label>`;
  return (
    `<div class="conv">${campo('usd', 'Dólares', '1')}<span class="conv__igual" aria-hidden="true">=</span>${campo('gtq', 'Quetzales', d.valor.toFixed(2))}</div>` +
    '<div class="conv__rapidos" role="group" aria-label="Montos rápidos en dólares">' + [1, 20, 50, 100, 500].map((n) => `<button data-usd="${n}">$${n}</button>`).join('') + '</div>' +
    `<div class="sello-linea">${sello(d.fuente, fechaCorta(d.fecha), d.fuenteUrl)}<span class="meta">${d.fecha === hoy ? esc(cambio) : 'Último dato, aún no sale el de hoy'}</span></div>`
  );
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
  ['Comercio', ['exportaci', 'importaci', 'arancel', 'comercio exterior', 'puerto', 'aduana', 'tratado', 'café', 'cafe', 'azúcar', 'banano', 'cardamomo', 'vestuario', 'maquila']],
  ['Combustibles', ['gasolin', 'diésel', 'diesel', 'combustible', 'petróleo', 'petrolera', 'crudo', 'gas propano']],
  ['Energía', ['energía', 'electricidad', 'tarifa eléctrica', 'hidroeléctrica']],
  ['Dólar', ['dólar', 'dolar', 'tipo de cambio', 'divisa', 'cambiari']],
  ['Remesas', ['remesa', 'migrante', 'deportad']],
  ['Bancos y crédito', ['banco', 'bancari', 'superintendencia de bancos', ' sib', 'crédito', 'credito', 'préstamo', 'prestamo', 'tarjeta de crédito', 'tasa de interés', 'tasa líder', 'junta monetaria', 'intendente']],
  ['Precios', ['inflaci', 'precio', 'canasta', 'ipc', 'costo de vida', 'tortilla', 'maíz']],
  ['Empleo', ['empleo', 'trabajo', 'trabajar', 'salario', 'sueldo', 'desempleo', 'igss', 'pensión', 'pensiones', 'jornada', 'laboral']],
  ['Impuestos y gobierno', ['impuesto', ' sat ', 'tributar', 'política fiscal', 'déficit', 'evasión', 'presupuesto', 'deuda pública', 'minfin', 'mineco']],
  ['Empresas', ['empresa', 'microempresa', 'emprend', 'planta', 'fábrica', 'industria', 'negocio', 'pyme', 'productiv']],
  ['Mercados', ['wall street', 'bolsa', 'acciones', 'reserva federal', ' fed ', ' bce ', 'inversor', 'mercados']],
  ['Tecnología', ['inteligencia artificial', ' ia ', 'tecnolog', 'digital', 'cripto', 'bitcoin']],
  ['Vivienda', ['vivienda', 'alquiler', 'hipotec', 'inmobiliari', 'ladrillo']],
  ['Agro', ['agrícola', 'agricult', 'cosecha', 'productores', 'ganader']],
  ['Salud', ['salud', 'vacuna', 'farmac', 'hospital', 'médic']],
  ['Clima', ['lluvia', 'clima', 'insivumeh', 'frente frío', 'bajas temperaturas', 'tormenta', 'huracán', 'sismo', 'temblor', 'terremoto', 'volcán', 'conred', 'helada']],
  ['Tránsito', ['tránsito', 'carretera', 'ruta al', 'ruta inter', 'kilómetro', 'bloqueo', 'carril', 'vehículo', 'provial', 'transmetro', 'accidente', 'choque', 'motorista']],
  ['Trámites y servicios', ['renap', ' dpi', 'pasaporte', 'licencia de conducir', 'boleto de ornato', 'trámite', 'irtra', 'horario', 'asueto', 'feriado', 'reservacion', 'impuesto de circulación']],
  ['Educación', ['mineduc', 'escuela', 'colegio', 'clases', 'maestro', 'magisterio', 'estudiante', 'universidad', 'usac']],
  ['Justicia y seguridad', [' mp ', 'fiscal ', 'juez', 'jueza', 'juicio', 'condena', 'tribunal', 'corte suprema', 'corte de constitucionalidad', 'ministerio público', 'pnc', 'captura', 'atentado', 'extorsi', 'inmunidad', 'sentencia']],
  ['Política', [' tse', 'elecci', 'partido', 'candidat', 'congreso', 'diputad', 'arévalo', 'presidente', 'gobierno', 'alcalde']]
];
export function temaNoticia(n, seccion = n.seccion) {
  const titulo = ` ${n.titulo} `.toLowerCase();
  const resumen = ` ${n.resumen ?? ''} ${n.afecta ?? ''} `.toLowerCase();
  let mejor = null, puntos = 0;
  for (const tema of TEMAS) {
    let p = 0;
    for (const k of tema[1]) { if (titulo.includes(k)) p += 2; if (resumen.includes(k)) p += 1; }
    if (p > puntos) { mejor = tema; puntos = p; }
  }
  if (mejor) return { nombre: mejor[0] };
  return seccion === 'mundo' || ['El País', 'DW', 'BBC Mundo'].includes(n.medio) ? { nombre: 'Mundo' } : { nombre: 'Guatemala' };
}

// ─── Fotos ───
// Se funden con la pantalla: sin marco, con el color de la foto alrededor (velo, claro y oscuro en fotos.js).
// En las noticias son del tema, no del hecho, y las de muertes o violencia van sin foto.
const FOTOS_TEMA = {
  Comercio: ['cafe', 'cafeto'], Combustibles: ['camionetas'], Energía: ['calle-noche'], Remesas: ['techos', 'casas'], 'Bancos y crédito': ['ciudad'],
  Precios: ['frutas', 'mercado'], Empleo: ['sexta'], 'Impuestos y gobierno': ['ciudad'], Empresas: ['ciudad', 'sexta'], Vivienda: ['casas', 'techos'], Agro: ['cafeto', 'cafe'],
  Clima: ['nubes', 'volcanes'], Tránsito: ['carretera', 'camioneta', 'camino'], Política: ['bandera'], Mundo: ['tierra'], Guatemala: ['volcanes', 'antigua']
};
const FOTOS_SECCION = { avisos: ['volcanes', 'techos', 'camino'], guatemala: ['antigua', 'sexta', 'techos'], dinero: ['mercado', 'ciudad', 'calle-noche'], mundo: ['tierra'] };
const SIN_FOTO = /muert|muere|murió|falleci|asesin|homicid|femicid|cadáver|víctima|tragedia|masacre|herid|atentado|secuestr|violaci|desaparecid|guerra|bombarde/i;
// grande: si el tema no tiene foto propia, usa una de la sección
export function fotoNoticia(n, seccion, usadas = new Set(), grande = false) {
  if (SIN_FOTO.test(n.titulo)) return null;
  const id = [...(FOTOS_TEMA[temaNoticia(n, seccion).nombre] ?? []), ...((grande && FOTOS_SECCION[seccion]) || [])].find((f) => !usadas.has(f));
  if (id) usadas.add(id);
  return id ?? null;
}
export const colores = (id) => `--velo:${FOTOS[id].velo};--claro:${FOTOS[id].claro};--oscuro:${FOTOS[id].oscuro}`;
export const creditoFoto = (id) => { const f = FOTOS[id]; return `<p class="credito">${f.lugar ? esc(f.lugar) + '. ' : ''}<a href="https://unsplash.com/photos/${f.pagina}" target="_blank" rel="noopener">Foto: ${esc(f.autor)}, Unsplash</a></p>`; };
export const miniatura = (id) => `<img class="foto-mini" src="/fotos/${id}-c.webp" width="240" height="240" alt="" loading="lazy" decoding="async">`;
const fondoFoto = (id, primera) => `<picture class="escena__foto"><source media="(min-width: 900px)" srcset="/fotos/${id}-g.webp"><img src="/fotos/${id}-v.webp" alt="" ${primera ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture>`;
// Escena: la foto llena la parte de arriba, el texto va sobre su cielo y abajo se vuelve el fondo de la página
export function escena(id, contenido, { alta = false, extra = '' } = {}) {
  return `<div class="escena${alta ? ' escena--alta' : ''}" style="${colores(id)}"${extra}>${fondoFoto(id, alta)}<div class="escena__texto">${contenido}</div></div>`;
}
export const portadaFoto = (id) => `<div class="escena escena--suelta" style="${colores(id)}" role="img" aria-label="${esc(FOTOS[id].alt)}">${fondoFoto(id)}</div>${creditoFoto(id)}`;

// La foto de Hoy sigue la hora de Guatemala: amanecer, día, tarde y noche. Dentro de cada una cambia por día
export const ESCENAS = { amanecer: ['tikal-amanecer', 'atitlan-sol'], dia: ['volcanes', 'muelle', 'atitlan'], tarde: ['antigua-tarde', 'nubes'], noche: ['ciudad-noche', 'antigua-noche', 'fuego'] };
export const horaLocal = (ahora = new Date()) => new Date(ahora.getTime() - 6 * 3600_000).getUTCHours();
export const momento = (hora) => (hora >= 5 && hora < 8 ? 'amanecer' : hora >= 8 && hora < 17 ? 'dia' : hora >= 17 && hora < 19 ? 'tarde' : 'noche');
export function fotoDelDia(hoy, hora) {
  const lista = ESCENAS[momento(hora)];
  return lista[diasEntre('2026-01-01', hoy) % lista.length];
}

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

// Lámina: la noticia sobre la foto, que se funde con el color de abajo. Sin foto, color liso
function lamina(n, seccion, usadas) {
  const t = titular(n), id = fotoNoticia(n, seccion, usadas, true);
  return `<div class="lamina"${id ? ` style="${colores(id)}"` : ''}>${id ? `<img src="/fotos/${id}.webp" alt="" loading="lazy" decoding="async">` : ''}<div class="lamina__texto">${t.cifra}<h3 class="titular">${t.enlace}</h3><div class="sello-linea">${sello(n.medio, n.fecha ? fechaCorta(n.fecha.slice(0, 10)) : '')}<span class="meta">${temaNoticia(n, seccion).nombre}</span></div></div></div>`;
}

// La primera de cada sección va en lámina con el resumen a la vista; las demás lo abren al tocar
export function tarjetaNoticia(n, seccion, grande = true, usadas = new Set()) {
  const t = titular(n);
  const cuerpo =
    (n.resumen ? `<p class="noticia__resumen">${esc(n.resumen)}</p>` : '') +
    (n.afecta ? `<p class="noticia__afecta"><strong>¿Cómo te afecta?</strong> ${esc(n.afecta)}</p>` : '') +
    (n.resumen ? '<p class="meta mt-sm">Resumen automático</p>' : '') +
    '<div class="noticia__acciones">' +
    `<a class="btn-texto" href="${esc(n.enlace)}" target="_blank" rel="noopener">Leer en ${esc(n.medio)}</a>` +
    `<button class="btn-texto" data-compartir="1" data-titulo="${esc(n.titulo)}" data-medio="${esc(n.medio)}" data-enlace="${esc(n.enlace)}">Compartir</button></div>`;
  if (grande) return `<article class="noticia noticia--grande">${lamina(n, seccion, usadas)}${cuerpo}</article>`;
  const foto = t.cifra ? null : fotoNoticia(n, seccion, usadas);
  return (
    `<article class="noticia${foto ? ' noticia--foto' : ''}"><div class="noticia__cab${t.cifra ? ' con-dato' : ''}">${foto ? `<img src="/fotos/${foto}.webp" alt="" loading="lazy" decoding="async">` : ''}${t.cifra}<div><h3 class="titular">${t.enlace}</h3><div class="sello-linea">${sello(n.medio, n.fecha ? fechaCorta(n.fecha.slice(0, 10)) : '')}<span class="meta">${temaNoticia(n, seccion).nombre}</span></div></div></div>` +
    `<details class="desplegable"><summary>${n.resumen ? 'Ver resumen' : 'Leer o compartir'} ${ico('abajo')}</summary><div>${cuerpo}</div></details></article>`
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

// ─── Avisos del momento ───
// Cada aviso trae su hora de vencimiento y se quita solo, también en una página que se quedó abierta
export const avisosVigentes = (lista, ahora = Date.now()) => (lista ?? []).filter((a) => Date.parse(a.vence) > ahora);
export function haceCuanto(iso, ahora = Date.now()) {
  const min = Math.max(0, Math.round((ahora - Date.parse(iso)) / 60_000));
  if (min < 60) return min < 2 ? 'hace un momento' : `hace ${min} min`;
  const h = Math.floor(min / 60);
  return h < 24 ? `hace ${h} h` : h < 48 ? 'ayer' : `hace ${Math.floor(h / 24)} días`;
}
const ICONO_AVISO = { cierre: 'via', choque: 'carro', servicio: 'enchufe', clima: 'nube', horario: 'reloj' };
const NOMBRE_AVISO = { cierre: 'Paso cerrado o desvío', choque: 'Choque o derrumbe', servicio: 'Servicios', clima: 'Clima', horario: 'Horarios' };
export function avisosHtml(resp, ahora = Date.now()) {
  const lista = avisosVigentes(resp?.avisos, ahora);
  if (!lista.length) return '';
  const fila = (a) => `<li><span class="ahora__ico">${ico(ICONO_AVISO[a.tipo] ?? 'alerta')}</span><div><h3><a href="${esc(a.enlace)}" target="_blank" rel="noopener">${esc(a.titulo)}</a></h3><p class="meta"><span class="visualmente-oculto">${NOMBRE_AVISO[a.tipo] ?? 'Aviso'}. </span>${esc(a.medio)}, <time datetime="${esc(a.fecha)}">${haceCuanto(a.fecha, ahora)}</time></p></div></li>`;
  // Hasta que pasan 90 minutos sin revisar no se dice nada; después se avisa que puede estar atrasado
  const viejo = resp.revisado && ahora - Date.parse(resp.revisado) > 5400_000;
  return (
    '<h2 class="titulo-seccion">Pasando ahora</h2>' +
    `<ul class="ahora">${lista.slice(0, 3).map(fila).join('')}</ul>` +
    (lista.length > 3 ? `<details class="desplegable"><summary>Ver ${lista.length - 3} más ${ico('abajo')}</summary><ul class="ahora">${lista.slice(3).map(fila).join('')}</ul></details>` : '') +
    `<p class="meta mt-sm">${resp.revisado ? `Revisado a las ${horaGuatemala(resp.revisado)}. ` : ''}${viejo ? 'Puede haber cambiado: confirma antes de salir.' : 'Se quitan solos cuando pasan las horas.'}</p>`
  );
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
  return { fecha: 'Actualizado el ' + fechaCorta(resp.fecha) + (hora ? ` a las ${hora}` : ''), contenido: cuerpo ? nav + cuerpo + '<p class="meta mt-md">Las fotos son ilustrativas: muestran el tema, no el hecho.</p>' : '<p class="texto-2">Hoy no encontramos noticias.</p>' };
}

// Una de cada sección primero y luego las que siguen; los días viejos solo traen guatemala y mundo
export function principales(resp, n = 4) {
  const orden = ['guatemala', 'avisos', 'dinero', 'mundo'].map((s) => (resp?.[s] ?? []).map((x) => ({ ...x, seccion: s })));
  const lista = [];
  for (let i = 0; lista.length < n && orden.some((s) => s[i]); i++) for (const s of orden) if (s[i]) lista.push(s[i]);
  return lista.slice(0, n);
}

export function titularesHtml(resp) {
  const lista = resp?.disponible ? principales(resp, 6) : [];
  if (!lista.length) return '';
  const usadas = new Set();
  return (
    '<h2 class="titulo-seccion">Noticias</h2><div class="riel" tabindex="0" role="region" aria-label="Noticias, se deslizan de lado">' +
    lista.map((n) => `<article>${lamina(n, n.seccion, usadas)}</article>`).join('') +
    `</div><div class="entre"><a class="btn-texto" href="#noticias">Ver todas con resumen${ico('adelante')}</a><span class="meta">Fotos ilustrativas</span></div>`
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
const AVISO_BANCO = { mediodia: 'medio día', posible: 'podrían cerrar', cerrado: 'cerrados' };
const LEYENDA_BANCO = { normal: 'horario normal', mediodia: 'cierran a mediodía', posible: 'podrían cerrar', cerrado: 'cerrados', finde: 'fin de semana' };
export const semanaHtml = (cal) =>
  '<ol class="semana">' + cal.semana.map((d) => {
    const [dia, num] = fechaDia(d.fecha).split(' ');
    return `<li><svg viewBox="0 0 42 42" aria-hidden="true">${MARCAS[d.estado]}</svg><b>${num}</b><span>${dia}</span><span class="visualmente-oculto">: ${LEYENDA_BANCO[d.estado]}</span></li>`;
  }).join('') + '</ol>';
function avisoSemana(cal) {
  const f = cal.semana.slice(1).filter((d) => AVISO_BANCO[d.estado]).map((d) => `El ${diaLargo(d.fecha)}, ${AVISO_BANCO[d.estado]}.`);
  return f.length ? f.join(' ') : `Sin cierres en los próximos ${cal.semana.length} días.`;
}

const fechaDato = (x) => { const [, num, mes] = fechaDia(x.fecha).split(' '); return `<span class="dato">${num} ${mes}</span>`; };

// Sin conexión puede quedar guardado el calendario de otro día. Se corre a hoy en vez de tirarlo:
// las fechas siguen siendo ciertas, y los pagos que anotó la persona nunca dejan de verse
export function calendarioAlDia(cal, hoy) {
  if (cal?.hoy === hoy) return cal;
  if (!cal) return { hoy, semana: [], pagos: [], clases: [], asuetos: { dias: [] } };
  const semana = cal.semana.filter((d) => d.fecha >= hoy);
  const siguen = (l) => l.filter((x) => (x.hasta ?? x.fecha) >= hoy);
  return { ...cal, hoy, semana: semana[0]?.fecha === hoy && semana.length > 1 ? semana : [], pagos: siguen(cal.pagos), clases: siguen(cal.clases), asuetos: { ...cal.asuetos, dias: siguen(cal.asuetos.dias) } };
}

// La portada contesta lo primero que uno necesita saber. Desde las 6 de la tarde habla de mañana
const BANCOS_ABREN = { normal: 'abren normal', mediodia: 'cierran a mediodía', posible: 'podrían cerrar', cerrado: 'no abren', finde: 'abren con horario de fin de semana' };
export function fraseBancos(cal, hora) {
  const i = hora >= 18 ? 1 : 0, dias = cal.semana, dia = dias[i];
  const nombre = (d) => (d === dias[1] ? 'mañana' : 'el ' + diaLargo(d.fecha));
  const otro = dias.slice(i + 1).find((d) => AVISO_BANCO[d.estado]);
  const sigue = !otro ? '' : ` ${nombre(otro).replace(/^./, (c) => c.toUpperCase())} ${BANCOS_ABREN[otro.estado]}.`;
  return `${i ? 'Mañana' : 'Hoy'} los bancos ${BANCOS_ABREN[dia.estado]}.${sigue}`;
}

// Lo que viene: fechas de todos (con fuente en Fechas) y los pagos que anotó la persona, en una sola lista
export function proximos(cal, propios = [], n = 5) {
  const deTodos = [...cal.pagos.map((x) => ({ ...x, tipo: 'Pago' })), ...cal.asuetos.dias.map((x) => ({ ...x, titulo: 'Asueto: ' + x.titulo, tipo: 'Asueto' })), ...cal.clases.map((x) => ({ ...x, tipo: 'Clases' }))].filter((x) => x.fecha >= cal.hoy);
  const orden = (a, b) => a.fecha.localeCompare(b.fecha);
  return [...deTodos.sort(orden).slice(0, n), ...propios].sort(orden);
}
export const avisoHoy = (lista, hoy) => {
  const cerca = lista.filter((y) => diasEntre(hoy, y.fecha) <= 3 && y.tipo !== 'Asueto');
  const x = cerca.find((y) => y.fecha >= hoy) ?? cerca[0];
  return x ? `${ico('campana')}<span>${x.fecha < hoy ? 'Se te pasó' : cuando(x.fecha, hoy)}: ${esc(x.titulo.replace(/^Vence /, 'vence '))}</span>` : '';
};
export const escenaHoy = (cal, hoy, hora) => {
  const id = fotoDelDia(hoy, hora);
  return escena(id, `<h1 class="frase">${cal?.semana.length ? fraseBancos(cal, hora) : 'Guatemala, al día'}</h1><p class="escena__aviso" id="aviso-hoy">${cal ? avisoHoy(proximos(cal), hoy) : ''}</p>`, { alta: true, extra: ` data-dia="${hoy}" data-momento="${momento(hora)}"` });
};

const botonRecordar = (x) => `<button class="btn-campana" data-recordar="${x.fecha}" data-titulo="${esc(x.titulo)}"${x.dia ? ` data-dia="${x.dia}"` : ''} aria-label="Recordarme: ${esc(x.titulo)}">${ico('campana')}</button>`;
const faltan = (fecha, hoy) => {
  const n = diasEntre(hoy, fecha);
  return n > 1 || n < -1 ? `<span class="prox__n"><b>${Math.abs(n)}</b> ${n < 0 ? 'días tarde' : 'días'}</span>` : `<span class="prox__n prox__n--ya"><b>${cuando(fecha, hoy)}</b></span>`;
};
export function proximosHtml(cal, propios = []) {
  const lista = proximos(cal, propios);
  return (
    `<div class="entre"><h2 class="titulo-seccion">Lo que viene</h2><button class="btn-suave" id="btn-agregar-pago">${ico('mas')}Mi pago</button></div>` +
    '<ul class="prox">' + lista.map((x) =>
      `<li${diasEntre(cal.hoy, x.fecha) < 0 ? ' class="prox--tarde"' : ''}>${faltan(x.fecha, cal.hoy)}` +
      (x.id
        ? `<button class="prox__que" data-editar="${esc(x.id)}">${esc(x.titulo)}<span>${fechaDia(x.fecha)}${x.monto ? ' · ' + q(x.monto) : ' · tu pago'}</span></button><button class="btn-campana btn-pagado" data-pagado="${esc(x.id)}" aria-label="Ya pagué ${esc(x.titulo)}">${ico('check')}</button>`
        : `<div class="prox__que">${esc(x.titulo)}<span>${fechaDia(x.fecha)}</span></div>`) +
      (x.fecha > cal.hoy ? botonRecordar(x) : '<i></i>') + '</li>'
    ).join('') + '</ul>' +
    (propios.length ? '' : '<p class="texto-2 mt-md">Anota tu luz, tu agua o tu tarjeta y aquí verás cuántos días faltan. Se guarda solo en este celular.</p>') +
    (lista.length > propios.length ? '' : '<p class="texto-2 mt-md">Sin conexión no pudimos cargar las demás fechas.</p>') +
    `<a class="btn-texto" href="#fechas">Ver calendario y fuentes${ico('adelante')}</a>`
  );
}

export function agendaHtml(cal) {
  if (!cal?.semana.length) return '<h2 class="titulo-seccion">Bancos</h2><p class="texto-2 mt-sm">No pudimos cargar las fechas.</p>';
  return `<h2 class="titulo-seccion">Bancos esta semana</h2>${semanaHtml(cal)}<p class="texto-2 mt-md">${avisoSemana(cal)}</p>`;
}

export function bancosHtml(cal) {
  if (!cal.semana.length) return '<p class="texto-2">Sin conexión no pudimos cargar los horarios de esta semana.</p>';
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

const filasFecha = (lista, conSello, hoy) => '<div class="filas">' + lista.map((x) =>
  `<div class="fila con-dato con-dato--campana">${fechaDato(x)}<div><div class="fila__nombre">${esc(x.titulo)}</div><p class="fila__detalle">${[x.hasta ? rango(x) : x.titulo.toLowerCase().startsWith(diaLargo(x.fecha)) ? '' : diaLargo(x.fecha).replace(/^./, (c) => c.toUpperCase()), esc(x.detalle ?? '')].filter(Boolean).join('. ')}</p>${conSello ? `<div class="sello-linea">${selloDe(x)}</div>` : ''}</div>${x.fecha > hoy ? botonRecordar(x) : ''}</div>`
).join('') + '</div>';

const sinFechas = '<p class="texto-2">Todavía no tenemos las próximas fechas.</p>';
export const pagosHtml = (cal) => (cal.pagos.length ? filasFecha(cal.pagos, true, cal.hoy) : sinFechas);
export const asuetosHtml = (cal) => (cal.asuetos.dias.length ? filasFecha(cal.asuetos.dias, false, cal.hoy) + `<div class="sello-linea">${selloDe(cal.asuetos)}</div><p class="texto-2 mt-sm">${esc(cal.asuetos.nota)}</p>` : sinFechas);
export const clasesHtml = (cal) => (cal.clases.length ? filasFecha(cal.clases, false, cal.hoy) + `<div class="sello-linea">${selloDe(cal.clasesFuente)}</div>` : sinFechas);

// Barras horizontales con su cifra al lado. La primera va en acento y las demás en neutro
export function barrasH(filas, max = Math.max(...filas.map((f) => f.valor))) {
  return '<div class="barrash">' + filas.map((f) => `<div class="barrash__fila"><span>${esc(f.nombre)}</span><span class="barrash__riel"><i class="${f.neutra ? 'parte--base' : 'parte--acento'}" style="width:${((f.valor / max) * 100).toFixed(1)}%"></i></span><span class="barrash__valor">${f.texto}</span></div>`).join('') + '</div>';
}

export function salarioHtml(cal) {
  const s = cal.salario;
  const max = Math.max(...s.filas.flatMap((f) => [f.guatemala, f.resto]));
  return (
    '<div class="tarjeta">' +
    s.filas.map((f) => `<h3 class="salario__act">${esc(f.actividad)}</h3>` + barrasH([{ nombre: 'Depto. de Guatemala', valor: f.guatemala, texto: q(f.guatemala) }, { nombre: 'Resto del país', valor: f.resto, texto: q(f.resto), neutra: true }], max) + (f.antes ? `<p class="texto-2 mt-sm">Subió ${q(f.guatemala - f.antes.guatemala)} al mes en Guatemala y ${q(f.resto - f.antes.resto)} en el resto del país.</p>` : '')).join('') +
    `<p class="texto-2 mt-md">${esc(s.nota)} ${cal.hoy < s.desde ? 'Rige' : 'Vigente'} desde el ${fechaCorta(s.desde)}.</p><div class="sello-linea">${selloDe(s)}${s.antes ? selloDe(s.antes) : ''}</div></div>` + revisorSalario(s)
  );
}

// ¿Te pagan el mínimo? El cálculo lo hace public/salario.js
function revisorSalario(s) {
  return (
    '<div class="tarjeta calc mt-md" id="revisor-salario"><h3 class="titulo-tarjeta">¿Te pagan el mínimo?</h3><div class="calc__campos calc__campos--tres">' +
    `<label class="campo"><span>Tu trabajo</span><select id="s-actividad">${s.filas.map((f) => `<option value="${f.guatemala}|${f.resto}">${esc(f.actividad)}</option>`).join('')}</select></label>` +
    '<label class="campo"><span>Trabajas en</span><select id="s-lugar"><option value="guatemala">Depto. de Guatemala</option><option value="resto">Otro departamento</option></select></label>' +
    '<label class="campo"><span>Te pagan al mes (Q)</span><input type="text" inputmode="decimal" autocomplete="off" id="s-pago"></label></div>' +
    `<div class="calc__resultado" id="s-resultado" aria-live="polite">${resultadoSalario(null)}</div></div>`
  );
}
export function resultadoSalario(pago, minimo) {
  if (!pago) return '<p class="calc__texto">Escribe lo que te pagan por jornada completa, con la bonificación y antes del IGSS.</p>';
  const falta = Math.round((minimo - pago) * 100) / 100;
  if (falta <= 0) return `<div class="calc__grande">Sí llega al mínimo</div><p class="calc__texto">${falta < 0 ? `Ganas ${q(-falta)} más que` : 'Es justo'} el mínimo de ${q(minimo)}.</p>`;
  return `<div class="calc__grande calc__grande--mal">Faltan ${q(falta)}</div><p class="calc__texto">El mínimo por jornada completa es ${q(minimo)} al mes. Si ya rige y te pagan menos, puedes denunciarlo en la Inspección General de Trabajo: <a href="tel:1511">llama al 1511</a>.</p><div class="sello-linea">${sello('AGN', fechaCorta('2025-07-01'), 'https://agn.gt/multas-de-hasta-18-salarios-minimos-a-patronos-que-incumplan-pago-del-bono-14/')}</div>`;
}

// En Hoy, solo mientras es novedad (hasta `destacarHasta`)
export function salarioHoyHtml(cal) {
  const s = cal?.salario;
  if (!s?.destacarHasta || cal.hoy > s.destacarHasta) return '';
  const f = s.filas[0];
  return `<a class="tarjeta destacado" href="/salario-minimo-guatemala"><span class="destacado__texto"><b>Salario mínimo ${s.anio}</b><span>${q(f.guatemala)} en el depto. de Guatemala, ${q(f.resto)} en los demás. Revisa si te lo pagan.</span></span>${ico('adelante')}</a>`;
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
    h('f-bancos', cal.semana.length ? `Bancos en los próximos ${cal.semana.length} días` : 'Bancos') + bancosHtml(cal) + especialesHtml(cal) +
    h('f-pagos', 'Pagos e impuestos') + pagosHtml(cal) +
    '</div><div class="col">' +
    h('f-asuetos', `Asuetos ${cal.asuetos.anio}`) + asuetosHtml(cal) +
    h('f-clases', 'Clases') + clasesHtml(cal) +
    h('f-salario', `Salario mínimo ${cal.salario.anio}`) + salarioHtml(cal) +
    h('f-telefonos', 'Teléfonos de emergencia') + telefonosHtml(cal) +
    '</div></div>'
  );
}

// ─── La escena de cada pestaña ───
export const escenaNoticias = (fecha = '') => escena('bandera', `<h1 class="titulo-pagina">Noticias</h1><p id="noticias-fecha">${esc(fecha)}</p>`);
export function escenaFechas(cal) {
  const a = cal?.asuetos.dias[0];
  return escena('antigua', `<h1 class="titulo-pagina">Fechas y horarios</h1><p>${a ? `Próximo asueto: ${esc(a.titulo)}, ${cuando(a.fecha, cal.hoy).toLowerCase()}` : 'Bancos, pagos, asuetos y clases'}</p>`);
}
export const escenaInvertir = () => escena('cafeto', '<h1 class="titulo-pagina">Tu dinero</h1><p>Cuánto cuesta pedir prestado y cuánto pagan por ahorrar</p>');

// ─── Préstamos ───
// Listas largas: cinco a la vista y el resto al tocar
const conMas = (filas, n = 5) =>
  `<div class="filas mt-md">${filas.slice(0, n).join('')}</div>` +
  (filas.length > n ? `<details class="desplegable"><summary>Ver ${filas.length - n} más ${ico('abajo')}</summary><div class="filas">${filas.slice(n).join('')}</div></details>` : '');
const rangoTasa = (f) => (f.min === f.max ? pct(f.min) : `${pct(f.min)} a ${pct(f.max)}`);
export function promediosHtml(p) {
  const d = p.promedios;
  return (
    '<div class="tarjeta">' + barrasH(d.filas.map((f) => ({ nombre: f.nombre, valor: f.tasa, texto: `${f.tasa.toFixed(1)}% al año`, neutra: f.id !== 'tarjeta' }))) +
    `<p class="texto-2 mt-md">${esc(d.aclaracion)}</p>` +
    `<div class="sello-linea">${sello(d.fuente, d.periodo.toLowerCase(), d.url)}</div></div>`
  );
}
export function prestamosHtml(p) {
  const tarjetas = p.tarjetas.filas.slice().sort((a, b) => a.max - b.max || a.min - b.min);
  const casa = p.vivienda.filas.slice().sort((a, b) => a.tasa - b.tasa);
  return {
    promedios: promediosHtml(p),
    tarjetas:
      `<p class="texto-2">${esc(p.tarjetas.nota)}</p>` +
      conMas(tarjetas.map((f) => `<div class="fila fila--corta"><div class="fila__cab"><span class="fila__nombre">${esc(f.entidad)}</span><span class="fila__valor">${rangoTasa(f)}</span></div>${f.detalle ? `<p class="fila__detalle">${esc(f.detalle)}</p>` : ''}</div>`)) +
      `<div class="sello-linea">${sello(p.tarjetas.fuente, fechaCorta(p.tarjetas.fecha), p.tarjetas.url)}<span class="meta">Por mes, antes de comisiones y seguros</span></div>`,
    vivienda:
      `<p class="texto-2">${esc(p.vivienda.nota)}</p><div class="filas mt-md">` +
      casa.map((f) => `<div class="fila"><div class="fila__cab"><span class="fila__nombre">${esc(f.entidad)}</span><span class="fila__valor">${f.desde ? '<span class="fila__desde">desde</span> ' : ''}${pct(f.tasa)}${f.tipoTasa ? `<span class="tasa__tipo">${esc(f.tipoTasa)}</span>` : ''}</span></div><p class="fila__detalle">${esc(f.producto)}</p><div class="sello-linea">${sello(f.fuente, fechaCorta(f.fecha), f.url)}</div></div>`).join('') +
      '</div>',
    antes: '<ol class="pasos">' + p.antes.map((x) => `<li><strong>${esc(x.titulo)}</strong><p>${esc(x.texto)}</p></li>`).join('') + '</ol>',
    derechos: `<ul class="puntos">${p.derechos.lista.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><div class="sello-linea">${sello(p.derechos.fuente, '', p.derechos.url)}</div>`
  };
}
// "Q" y su cifra no se separan al cambiar de línea
export const juntas = (html) => html.replace(/Q (?=\d)/g, 'Q\u00a0');
// Lo que se ve al mover los números del préstamo: cuota, y de cada Q100 que pides cuánto devuelves
export function resultadoPrestamo(r, monto, meses) {
  if (!r) return '<p class="calc__texto">Escribe cuánto pides, la tasa y los meses.</p>';
  const parte = (monto / r.total) * 100;
  return juntas(
    `<div class="calc__grande">${q(r.cuota)} <span class="calc__unidad">al mes</span></div>` +
    `<p class="calc__texto">Pides ${q(monto, 0)} y en ${meses} ${meses === 1 ? 'mes' : 'meses'} devuelves ${q(r.total)}. Por cada Q 100 que te prestan pagas <strong>${q((r.total / monto) * 100)}</strong>.</p>` +
    `<div class="barra-partida" aria-hidden="true"><span class="parte--base" style="width:${parte.toFixed(2)}%"></span><span class="parte--mal" style="width:${(100 - parte).toFixed(2)}%"></span></div>` +
    `<div class="leyenda"><span><i class="parte--base"></i>Lo que pides</span><span><i class="parte--mal"></i>Intereses ${q(r.intereses)}</span></div>`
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
    plazo: conMas(plazo.map((f) => filaTasa(f, 'monto'))),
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
export function contenidoPortada({ tipoCambio, indicadores, dato, noticias, inversiones, prestamos, avisos, calendario, hoy, hora = 12, ahora = Date.now() }) {
  const piezas = { 'escena-hoy': escenaHoy(calendario, hoy, hora), 'credito-hoy': creditoFoto(fotoDelDia(hoy, hora)), 'escena-fechas': escenaFechas(calendario), 'escena-invertir': escenaInvertir(), 'escena-noticias': escenaNoticias() };
  if (calendario) {
    piezas['card-agenda'] = agendaHtml(calendario);
    piezas['card-salario'] = salarioHoyHtml(calendario);
    piezas['card-proximos'] = proximosHtml(calendario);
    piezas['fechas-contenido'] = fechasHtml(calendario);
  }
  if (tipoCambio?.disponible) {
    piezas['card-tipo-cambio'] = tarjetaTipoCambio(tipoCambio);
    piezas['card-convertidor'] = convertidorHtml(tipoCambio, hoy);
  }
  if (indicadores) piezas['lista-indicadores'] = indicadoresHtml(indicadores);
  if (dato) piezas['card-dato-del-dia'] = datoDelDiaHtml(dato);
  if (noticias) {
    const n = noticiasHtml(noticias);
    piezas['escena-noticias'] = escenaNoticias(n.fecha);
    piezas['noticias-contenido'] = n.contenido;
    piezas['titulares-hoy'] = titularesHtml(noticias);
  }
  if (avisos) piezas['card-avisos'] = avisosHtml(avisos, ahora);
  if (prestamos) {
    const p = prestamosHtml(prestamos);
    piezas['prestamos-promedios'] = p.promedios;
    piezas['tabla-tarjetas'] = p.tarjetas;
    piezas['tabla-vivienda'] = p.vivienda;
    piezas['prestamos-antes'] = p.antes;
    piezas['prestamos-derechos'] = p.derechos;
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
