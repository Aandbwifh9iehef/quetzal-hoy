import { parsearRss } from './rss.js';
import { fechaGuatemala } from './formato.js';

// Modelos de Workers AI, en orden: si el primero falla (p. ej. lo retiran del catálogo), se usa el siguiente.
// El anterior, @cf/meta/llama-3.1-8b-instruct-fp8, lo retiró Cloudflare el 20 nov 2026 (error 5028) y
// desde ese día las noticias salían solo con titular.
// Neuronas por token según la tabla de precios de Workers AI (1,000 neuronas = US$0.011).
export const MODELOS_IA = [
  // Gemma 4: sin el modo de razonamiento, que gasta tokens antes de responder
  { id: '@cf/google/gemma-4-26b-a4b-it', opciones: { chat_template_kwargs: { enable_thinking: false } }, neuronas: { entrada: 0.009091, salida: 0.027273 } },
  { id: '@cf/meta/llama-3.3-70b-instruct-fp8-fast', opciones: {}, neuronas: { entrada: 0.026668, salida: 0.204805 } }
];
export const MODELO_IA = MODELOS_IA[0].id;
export const NEURONAS_POR_TOKEN = MODELOS_IA[0].neuronas;
export const CLAVE_ULTIMO = 'noticias:ultimo';
export const CLAVE_INDICE = 'noticias:indice';
export const CLAVE_USO = 'noticias:uso';
export const DIAS_ARCHIVO = 30;
// 'avisos' = lo que cambia tu día (cierres, clima, trámites); 'guatemala' = país; 'dinero' = economía
export const CUOTA = { avisos: 4, guatemala: 5, dinero: 5, mundo: 4 };
const MAX_POR_FUENTE = { avisos: 2, guatemala: 2, dinero: 3, mundo: 2 };
const HORAS = { avisos: 24, guatemala: 48, dinero: 48, mundo: 48 };
const MAX_POR_RSS = 40;      // titulares que se leen de cada medio
const MAX_CANDIDATOS = 25;   // por sección, antes de quitar repetidas (mantiene bajo el uso de CPU)

const CLAVES = [
  [3, ['econom', 'quetzal', 'dólar', 'dolar', 'tipo de cambio', 'remesa', 'inflaci', 'banguat', 'impuesto', 'tributar', ' sat ', 'salario', 'sueldo', 'canasta básica', 'combustible', 'gasolina', 'diésel', 'diesel', 'banco', 'bancari', 'crédito', 'credito', 'préstamo', 'prestamo', 'tasa de interés', 'tasa líder', 'inversi', 'bolsa', ' pib', 'exportaci', 'importaci', 'arancel', 'deuda', 'presupuesto', 'desempleo', 'empleo', 'igss', 'pensi', 'ahorro', 'finanz', 'fiscal', 'petróleo', 'petroleo', 'reserva federal', ' fed ', 'recesión', 'superintendencia de bancos', ' sib', 'cooperativa', 'hipoteca', 'tarifa', 'junta monetaria', 'política monetaria', 'fondo monetario', ' fmi', 'banco mundial', 'bce ', 'wall street', 'mercado', 'precio']],
  [2, ['empresa', 'comercio', 'industria', 'producci', 'crecimiento', 'vivienda', 'energía', 'electricidad', 'turismo', 'agricult', 'café', 'azúcar', 'cardamomo', 'banano', 'minería', 'contrato', 'licitaci', 'inversionista', 'consumidor', 'aduana', 'puerto', 'migra', 'cripto', 'bitcoin', 'nearshoring', 'zona franca', 'tratado', 'plan de pensiones', 'jubilaci', 'factura', 'cobro', 'pago']],
  [-6, ['fútbol', 'futbol', 'selección nacional', 'liga nacional', 'horóscopo', 'farándula', 'concierto', 'miss universo', 'partido amistoso', 'mundial de', 'champions', 'nfl', 'nba', 'béisbol']]
];

export function puntuarFinanciera(item, fuente = {}) {
  const t = ` ${item.titulo} ${item.descripcion ?? ''} `.toLowerCase();
  let puntos = fuente.seccionEconomica ? 3 : 0;
  for (const [peso, lista] of CLAVES) {
    for (const k of lista) {
      if (t.includes(k)) puntos += peso;
    }
  }
  return puntos;
}

export function esFinanciera(item, fuente = {}) {
  return puntuarFinanciera(item, fuente) >= 3;
}

// Lo que nunca entra: deportes, farándula y opinión, por categoría del medio o por palabras del titular
const CATEGORIAS_FUERA = /deport|f[uú]tbol|far[aá]ndula|espect[aá]culo|entreten|opini[oó]n|editorial|columna|hor[oó]scopo|videojuego|celebridad|patrocinad|bienestar/i;
const TITULAR_FUERA = /f[uú]tbol|liga nacional|selecci[oó]n (nacional|de guatemala)|concacaf|\bcopa\b|champions|mundial 20|goleador|fichaje|hor[oó]scopo|far[aá]ndula|miss universo|celebridad|videojuego|\bnba\b|\bnfl\b/i;
export function quedaFuera(item) {
  return TITULAR_FUERA.test(item.titulo) || (item.categorias ?? []).slice(0, 4).some((c) => CATEGORIAS_FUERA.test(c));
}

// Cada expresión vale 3 en el titular y 1 en la descripción
const AVISOS = [
  /\bbloqueos?\b/i, /cierre (total|parcial|de (la )?(ruta|carretera|calle|carril|paso))/i, /\bcarril(es)?\b/i, /tr[aá]nsito (lento|pesado|complicado|cerrado)/i, /\bprovial\b/i, /\btransmetro\b|\btubus\b/i,
  /corte(s)? de (agua|energ[ií]a|luz)/i, /sin (agua|luz|energ[ií]a)\b/i, /suspensi[oó]n (de|del) (servicio|clases|agua|energ)/i,
  /\blluvias?\b/i, /frente fr[ií]o|bajas temperaturas|\bheladas?\b/i, /\bsismo\b|\btemblor\b|terremoto/i, /volc[aá]n|erupci[oó]n/i, /alerta (roja|naranja|amarilla|sanitaria|por)/i, /\bconred\b|insivumeh/i,
  /\basuetos?\b|\bferiados?\b/i, /\bhorarios?\b/i, /qu[eé] (abre|cierra)/i, /\brenap\b|\bdpi\b|\bpasaportes?\b/i, /licencia de conducir/i, /boleto de ornato|impuesto de circulaci[oó]n/i,
  /[uú]ltimo d[ií]a|plazo para|vence (el|hoy)|\bpr[oó]rroga\b/i, /inscripci[oó]n(es)?\b/i, /inicio de clases|calendario escolar/i, /jornada(s)? de vacunaci[oó]n/i, /reservaciones/i, /salario m[ií]nimo/i
];
const PAIS = /congreso|diputad|gobierno|president|ministr|ministerio|corte (suprema|de constitucionalidad)|\bcc\b|\bcsj\b|\bmp\b|fiscal[ií]a|\btse\b|eleccion|electoral|\bley(es)?\b|reforma|hospital|\bigss\b|\bsalud\b|mineduc|maestros|educaci[oó]n|carretera|aeropuerto|\bpuerto\b|municipalidad|alcalde|migrante|deportad|seguridad|presupuesto/i;
const SUCESO = /asesin|balead|a balazos|cad[aá]ver|capturan|captura de|apu[nñ]al|sicari|decapit|muere|muertos|fallece/i;
const MUNDO = /guatemala|centroam[eé]rica|m[eé]xico|estados unidos|ee\.? ?uu|\btrump\b|migra|remesa|latinoam[eé]rica|am[eé]rica latina|petr[oó]leo|guerra|\bonu\b|china|clima|pandemia|\boms\b/i;

function puntosAviso(it) {
  let p = 0;
  for (const re of AVISOS) p += re.test(it.titulo) ? 3 : re.test(it.descripcion ?? '') ? 1 : 0;
  return p;
}

// Decide en qué sección va cada titular. Devuelve null si no interesa.
export function clasificar(item, fuente = {}) {
  if (quedaFuera(item)) return null;
  const categorias = item.categorias ?? [];
  const deMundo = fuente.region === 'mundo' || categorias.slice(0, 3).some((c) => /internacional|^mundo$/i.test(c));
  if (deMundo) {
    if (fuente.seccionEconomica) {
      const p = puntuarFinanciera(item, fuente);
      return p >= 3 ? { seccion: 'mundo', puntos: Math.min(p, 8) } : null;
    }
    return { seccion: 'mundo', puntos: (MUNDO.test(item.titulo) ? 6 : 2) - (SUCESO.test(item.titulo) ? 3 : 0) };
  }
  const aviso = puntosAviso(item);
  const suceso = SUCESO.test(item.titulo);
  if (aviso >= 3 && !suceso) return { seccion: 'avisos', puntos: aviso };
  const economica = fuente.seccionEconomica || categorias.slice(0, 3).some((c) => /econom[ií]a/i.test(c));
  // En un medio general, una sola palabra suelta ("banco", "precio") no basta para llamarla de dinero
  const dinero = puntuarFinanciera(item, { seccionEconomica: economica });
  if (dinero >= (economica ? 3 : 6)) return { seccion: 'dinero', puntos: dinero };
  const pais = (PAIS.test(item.titulo) ? 5 : PAIS.test(item.descripcion ?? '') ? 3 : 1) - (suceso ? 4 : 0);
  return pais >= 1 ? { seccion: 'guatemala', puntos: pais } : null;
}

const VACIAS = new Set(['de', 'la', 'el', 'en', 'y', 'a', 'los', 'las', 'del', 'por', 'con', 'para', 'un', 'una', 'que', 'se', 'su', 'sus', 'al', 'lo', 'es', 'más', 'mas', 'como', 'este', 'esta', 'tras', 'sobre', 'ante', 'hasta', 'desde', 'entre', 'sin', 'ya', 'no', 'estos', 'estas', 'son', 'ser', 'hay', 'cómo', 'como', 'qué', 'quien', 'quién', 'nuevo', 'nueva']);

const memoria = new Map();
export function palabrasClave(titulo) {
  const guardada = memoria.get(titulo);
  if (guardada) return guardada;
  if (memoria.size > 2000) memoria.clear();
  const claves = new Set(
    titulo.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ\s]/g, ' ').split(/\s+/).filter((p) => p.length > 2 && !VACIAS.has(p))
  );
  memoria.set(titulo, claves);
  return claves;
}

export function similitud(a, b) {
  const A = palabrasClave(a), B = palabrasClave(b);
  if (A.size === 0 || B.size === 0) return 0;
  let inter = 0;
  for (const p of A) if (B.has(p)) inter++;
  return inter / (A.size + B.size - inter);
}

function palabrasComunes(a, b) {
  const B = palabrasClave(b);
  let n = 0;
  for (const p of palabrasClave(a)) if (B.has(p)) n++;
  return n;
}

// Misma noticia si los titulares se parecen mucho, o si comparten varias palabras concretas
export function esMismaNoticia(a, b) {
  if (a.enlace === b.enlace) return true;
  const sim = similitud(a.titulo, b.titulo);
  return sim >= 0.5 || (sim >= 0.25 && palabrasComunes(a.titulo, b.titulo) >= 3);
}

export function quitarDuplicados(items) {
  const salida = [];
  for (const it of items) {
    if (!salida.some((s) => esMismaNoticia(s, it))) salida.push(it);
  }
  return salida;
}

// Primero reparte entre medios (tope por fuente); si aún faltan, rellena con lo mejor que quede
export function elegir(items, n, maxPorFuente = 3) {
  const ordenados = [...items].sort((a, b) => (b.puntos - a.puntos) || ((b.fecha ?? '').localeCompare(a.fecha ?? '')));
  const porFuente = {};
  const salida = [];
  const sobrantes = [];
  for (const it of ordenados) {
    porFuente[it.fuente] = (porFuente[it.fuente] ?? 0) + 1;
    if (salida.length < n && porFuente[it.fuente] <= maxPorFuente) salida.push(it);
    else sobrantes.push(it);
  }
  for (const it of sobrantes) {
    if (salida.length >= n) break;
    salida.push(it);
  }
  return salida;
}

// Cada cifra se guarda con sus dos lecturas posibles ("20,015.7" → 20015.7 o 20.0157)
export function variantesCifra(texto) {
  const limpio = texto.replace(/[.,]$/, '');
  return [limpio.replace(/,/g, ''), limpio.replace(/\./g, '').replace(/,/g, '.')];
}

export function extraerCifras(texto) {
  const cifras = new Set();
  for (const m of (texto ?? '').matchAll(/\d[\d.,]*/g)) for (const v of variantesCifra(m[0])) cifras.add(v);
  return cifras;
}

// Cuenta puntos finales reales; ignora abreviaturas como "EE. UU." o "Q4.5"
function contarFrases(t) {
  const n = (t.match(/[a-záéíóúñ0-9%)»”"'][.!?]+(?=\s+[A-ZÁÉÍÓÚÑ¿¡“"]|\s*$)/g) ?? []).length;
  return n || (t.trim() ? 1 : 0);
}

export function validarResumen(resumen, afecta, textoFuente) {
  // "Cómo te afecta" puede venir vacío: no toda noticia le cambia el día a alguien
  if (!resumen || typeof resumen !== 'string' || (afecta != null && typeof afecta !== 'string')) return { ok: false, motivo: 'vacío' };
  resumen = resumen.trim(); afecta = (afecta ?? '').trim();
  if (!resumen) return { ok: false, motivo: 'vacío' };
  if (resumen.length > 320 || afecta.length > 200) return { ok: false, motivo: 'muy largo' };
  if (contarFrases(resumen) > 2) return { ok: false, motivo: 'resumen con más de 2 frases' };
  if (contarFrases(afecta) > 1) return { ok: false, motivo: '"cómo te afecta" con más de 1 frase' };
  const permitidas = extraerCifras(textoFuente);
  for (const m of (resumen + ' ' + afecta).matchAll(/\d[\d.,]*/g)) {
    if (!variantesCifra(m[0]).some((v) => permitidas.has(v))) return { ok: false, motivo: `cifra no presente en la fuente: ${m[0]}` };
  }
  return { ok: true };
}

export function construirPrompt(item) {
  return [
    {
      role: 'system',
      content:
        'Eres un redactor de noticias para gente común de Guatemala. Escribes en español sencillo, de tú, frases cortas, sin jerga. ' +
        'Usas SOLO la información del titular y la descripción que te dan. No inventes cifras, nombres ni causas. No opines ni tomes partido en política; si es una acusación, di quién la hace y no la des por cierta. Si no hay suficiente información, deja los campos vacíos. ' +
        'Responde únicamente con un JSON de esta forma: {"resumen": "máximo 2 frases", "afecta": "1 frase que empieza con un verbo o con \'Si...\' explicando cómo afecta a una persona común; déjalo vacío si no le afecta de forma directa"}.'
    },
    { role: 'user', content: `Titular: ${item.titulo}\nDescripción: ${item.descripcion || '(sin descripción)'}` }
  ];
}

function extraerJson(texto) {
  const m = /\{[\s\S]*\}/.exec(texto ?? '');
  if (!m) return null;
  try { return JSON.parse(m[0]); } catch { return null; }
}

// Workers AI responde de tres formas según el modelo: texto en `response`, `response` ya convertido
// en objeto, o el formato de OpenAI en `choices[0].message.content`.
export function jsonDeRespuesta(r) {
  if (r?.response && typeof r.response === 'object') return r.response;
  return extraerJson(typeof r?.response === 'string' ? r.response : r?.choices?.[0]?.message?.content);
}

export async function generarResumen(ai, item) {
  const errores = [];
  for (const modelo of MODELOS_IA) {
    let respuesta;
    try {
      respuesta = await ai.run(modelo.id, { messages: construirPrompt(item), max_tokens: 300, temperature: 0.2, ...modelo.opciones });
    } catch (err) {
      errores.push(`${modelo.id}: ${err?.message ?? err}`);
      continue;
    }
    const uso = { entrada: respuesta?.usage?.prompt_tokens ?? 0, salida: respuesta?.usage?.completion_tokens ?? 0 };
    uso.neuronas = respuesta?.usage?.neurons ?? (uso.entrada * modelo.neuronas.entrada + uso.salida * modelo.neuronas.salida);
    const json = jsonDeRespuesta(respuesta);
    const val = validarResumen(json?.resumen, json?.afecta, `${item.titulo} ${item.descripcion}`);
    return { ok: val.ok, motivo: val.motivo, modelo: modelo.id, resumen: val.ok ? json.resumen.trim() : null, afecta: val.ok ? (json.afecta ?? '').trim() || null : null, uso };
  }
  throw new Error(errores.join(' | '));
}

export function neuronasEstimadas(uso) {
  return Math.round(uso.entrada * NEURONAS_POR_TOKEN.entrada + uso.salida * NEURONAS_POR_TOKEN.salida);
}

async function leerFuente(fuente, fetchFn) {
  const res = await fetchFn(fuente.url, { headers: { 'User-Agent': 'Mozilla/5.0 QuetzalHoy/1.0 (+https://hoy.compoundclub.fyi)' }, signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return parsearRss(await res.text());
}

// "Titular | Economía" → "Titular" (CRN agrega la sección al final)
const limpiarTitular = (t) => t.replace(/\s*\|\s*[^|]{0,30}$/, '').trim() || t;

export async function recolectar(fuentes, fetchFn, ahora) {
  const errores = [];
  const listas = await Promise.all(fuentes.map(async (f) => {
    try {
      return { f, lista: (await leerFuente(f, fetchFn)).slice(0, MAX_POR_RSS) };
    } catch (err) {
      errores.push(`${f.id}: ${err.message}`);
      return { f, lista: [] };
    }
  }));
  const items = [];
  for (const { f, lista } of listas) {
    for (const crudo of lista) {
      const it = { ...crudo, titulo: limpiarTitular(crudo.titulo) };
      const c = clasificar(it, f);
      if (!c) continue;
      if (it.fecha && Date.parse(it.fecha) < ahora.getTime() - HORAS[c.seccion] * 3600_000) continue;
      items.push({ ...it, fuente: f.nombre, medio: f.nombre, region: f.region, ...c });
    }
  }
  return { items, errores };
}

export async function actualizarNoticias(env, { fuentes, fetchFn = fetch, ai = env.AI, ahora = new Date() }) {
  const hoy = fechaGuatemala(ahora);
  const { items, errores } = await recolectar(fuentes.filter((f) => !f.soloAvisos), fetchFn, ahora);
  const previo = await env.DATA.get(CLAVE_ULTIMO, 'json');
  // Si ningún medio respondió, se queda lo último en vez de borrar la portada
  if (!items.length && previo) return { ...previo, errores, conservado: true };

  const porPuntos = (a, b) => (b.puntos - a.puntos) || ((b.fecha ?? '').localeCompare(a.fecha ?? ''));
  const candidatos = Object.keys(CUOTA).flatMap((s) => items.filter((i) => i.seccion === s).sort(porPuntos).slice(0, MAX_CANDIDATOS));
  const unicos = quitarDuplicados(candidatos);
  const elegidas = Object.fromEntries(Object.keys(CUOTA).map((s) => [s, elegir(unicos.filter((i) => i.seccion === s), CUOTA[s], MAX_POR_FUENTE[s])]));

  // Las que ya se resumieron en una vuelta anterior no gastan IA otra vez
  const yaResumidas = new Map(Object.keys(CUOTA).flatMap((s) => previo?.[s] ?? []).filter((n) => n.resumen).map((n) => [n.enlace, n]));

  const uso = { entrada: 0, salida: 0, resumenes: 0, descartados: 0, sinIa: 0, reusados: 0, neuronas: 0 };
  let errorIa = null;
  const salida = { fecha: hoy, generado: ahora.toISOString() };
  const resumir = async (it) => {
    const noticia = { titulo: it.titulo, enlace: it.enlace, medio: it.medio, fecha: it.fecha, resumen: null, afecta: null };
    const antes = yaResumidas.get(it.enlace);
    if (antes) { uso.reusados++; return { ...noticia, resumen: antes.resumen, afecta: antes.afecta }; }
    if (!ai) { uso.sinIa++; return noticia; }
    try {
      const r = await generarResumen(ai, it);
      uso.entrada += r.uso.entrada; uso.salida += r.uso.salida; uso.neuronas += r.uso.neuronas;
      uso.modelo = r.modelo;
      if (r.ok) { noticia.resumen = r.resumen; noticia.afecta = r.afecta; uso.resumenes++; }
      else { uso.descartados++; console.log(`Resumen descartado (${r.motivo}): ${it.titulo.slice(0, 60)}`); }
    } catch (err) {
      uso.sinIa++;
      errorIa = String(err?.message ?? err).slice(0, 300);
      console.error(`IA falló en "${it.titulo.slice(0, 60)}": ${errorIa}`);
    }
    return noticia;
  };
  // Las llamadas a la IA van en paralelo (cada una tarda varios segundos)
  await Promise.all(Object.keys(CUOTA).map(async (sec) => { salida[sec] = await Promise.all(elegidas[sec].map(resumir)); }));
  uso.neuronas = Math.round(uso.neuronas);
  // Queda a la vista en /api/noticias/uso para notar rápido si la IA deja de responder
  if (errorIa) uso.errorIa = errorIa;
  salida.uso = uso;
  salida.errores = errores;

  const indice = ((await env.DATA.get(CLAVE_INDICE, 'json')) ?? []).filter((d) => d !== hoy);
  indice.unshift(hoy);
  const indiceFinal = indice.slice(0, DIAS_ARCHIVO);
  await env.DATA.put(`noticias:${hoy}`, JSON.stringify(salida), { expirationTtl: (DIAS_ARCHIVO + 2) * 86400 });
  await env.DATA.put(CLAVE_ULTIMO, JSON.stringify(salida));
  await env.DATA.put(CLAVE_INDICE, JSON.stringify(indiceFinal));
  // Hay varias vueltas al día: el uso del día se suma
  const historialUso = (await env.DATA.get(CLAVE_USO, 'json')) ?? [];
  const delDia = historialUso.find((u) => u.fecha === hoy) ?? {};
  const sumado = { ...uso };
  for (const [k, v] of Object.entries(uso)) if (typeof v === 'number') sumado[k] = v + (delDia[k] ?? 0);
  const log = historialUso.filter((u) => u.fecha !== hoy);
  log.unshift({ fecha: hoy, ...sumado });
  await env.DATA.put(CLAVE_USO, JSON.stringify(log.slice(0, DIAS_ARCHIVO)));

  return salida;
}
