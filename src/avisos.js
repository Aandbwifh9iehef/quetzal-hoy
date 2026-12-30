// Avisos del momento: calles cerradas, choques que traban el paso, cortes de luz o agua, clima y lugares
// que no abren. Se revisan cada hora con el RSS de los medios. No usan IA: titular, medio, hora y enlace.
// Un aviso viejo confunde más que no tener aviso, así que cada uno trae su hora de vencimiento (`vence`).
import { parsearRss } from './rss.js';
import { esMismaNoticia, quedaFuera } from './noticias.js';

export const CLAVE_AVISOS = 'avisos:ultimo';
export const MAX_AVISOS = 8;
const HORA = 3600_000;

// Horas que dura cada tipo desde que el medio lo publicó, si el titular no dice hasta cuándo
export const DURACION = { choque: 4, cierre: 10, servicio: 12, clima: 12, horario: 18 };

const LUGAR_VIAL = /\bruta\b|carretera|\bkm\b|kil[oó]metro|calzada|bulevar|avenida|autopista|perif[eé]rico|carril|\bpuente\b|\bpaso\b|\bv[ií]as?\b/i;
const TIPOS = [
  // Primero el choque: si traba el paso se despeja en horas, no dura lo que un cierre
  ['choque', /\bchoques?\b|colisi[oó]n|accidente|v[uo]lc(a|ó|adura)|tr[aá]iler|varad[ao]/i],
  ['cierre', /derrumbes?\b|deslizamientos?\b|\bbloqueos?\b|bloquean? (el paso|la ruta|la carretera)|cierres? (viales|vial|total|parcial|de|en) ?|cerrad[ao]s? (el paso|la ruta|la calle|la v[ií]a|por (trabajos|obras|mantenimiento|reparaci))|cierran (la |el )?(ruta|calle|v[ií]a|paso|carretera|avenida|calzada)|v[ií]as alternas|rutas alternas|desv[ií]os?\b|se prev[eé] tr[aá]fico|restricci[oó]n(es)? .{0,20}(camiones|transporte pesado|veh[ií]culos)/i],
  ['servicio', /cortes? de (agua|energ[ií]a|luz)|interrupci[oó]n(es)? (del servicio )?de(l)? (agua|energ|luz|servicio)|racionamiento de (agua|energ|luz)|sin (agua|luz|energ[ií]a)\b|suspensi[oó]n (de|del) (servicio|agua|energ|clases)|suspenden (clases|servicio)|apag[oó]n/i],
  ['clima', /alerta (roja|naranja|amarilla)|\bsismo\b|temblor|terremoto|erupci[oó]n|frente fr[ií]o|\bheladas?\b|tormenta|inundaci|lluvias? (fuertes?|intensas?|provoca|causa)/i],
  ['horario', /no (abrir[aá]n?|atender[aá]n?|habr[aá] atenci[oó]n)|estar[aá]n? cerrad|horarios? (especial|de atenci[oó]n|de fin de a[ñn]o|en a[ñn]o nuevo|en navidad)|qu[eé] (abre|cierra)/i]
];
// "Cierre de año", "cierre fiscal"... no cierran ninguna calle
const NO_ES_CIERRE = /cierres? de (a[ñn]o|campa[ñn]a|temporada|ciclo|mes|operaciones|la bolsa|curso|filas|negocios|frontera)|cierres? fiscal/i;
// "Cierre", "bloqueo" o "desvío" a secas pueden ser de una oficina, del Congreso o de fondos: tiene que decir qué vía o zona
const VIA_O_LUGAR = /calles?\b|\bv[ií]as?\b|viales?|rutas?\b|carretera|carril|\bpaso\b|\bzonas? \d|aeropuerto|puente|avenida|calzada|bulevar|perif[eé]rico/i;
const RESUELTO = /reabren?|reabierto|habilitan? (el|ambos|paso|la ruta|la carretera)|liberan? (el paso|la ruta|v[ií]a|carril)|restablec|normaliza|ya hay paso|retiran (el )?(bloqueo|veh[ií]culo|tr[aá]iler)/i;
const VIOLENCIA = /balazo|balead|ataque armado|asesin|sicari|cad[aá]ver|asalt|captura|robo|extorsi/i;
// Otros países y notas que miran hacia atrás o cuentan un caso sin utilidad para moverse
const AFUERA = /brasil|colombia|m[eé]xico|honduras|espa[ñn]a|estados unidos|ee\.? ?uu|argentina|chile|per[uú]\b|venezuela|ecuador|\bturqu[ií]a|\bindia\b|\bchina\b|jap[oó]n|indonesia|filipinas|rusia|ucrania|nicaragua|costa rica|\bcuba\b|hait[ií]|\bel salvador\b|taiw[aá]n|afganist|\bir[aá]n\b|\bitalia\b|grecia|francia|alemania|portugal|nepal|marruecos|sud[aá]frica|pap[uú]a|nueva (york|zelanda)|tailandia|vietnam|panam[aá]\b|texas|florida|california/i;
const RESUMENES = /tormenta (pol[ií]tica|medi[aá]tica|perfecta|en redes)|^(los )?accidentes|\bdurante (el|la|las|los|fiestas|\d)|\ben lo que va|balance|estad[ií]stic|recuento|a[ñn]os? despu[eé]s|juicio|condena|sentencia|v[ií]ctimas? de|velan|sepult|identifican|incidentes viales/i;

const MES = { enero: 1, febrero: 2, marzo: 3, abril: 4, mayo: 5, junio: 6, julio: 7, agosto: 8, septiembre: 9, octubre: 10, noviembre: 11, diciembre: 12 };

// "hasta el 31 de diciembre", "este 31 de diciembre": el aviso sirve hasta que termine ese día en Guatemala
export function finEscrito(texto, publicado) {
  const m = /(?:hasta el|hasta la madrugada del|este(?: \S+)?|del?|el) (\d{1,2}) de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)/i.exec(texto);
  if (!m) return null;
  const base = new Date(publicado);
  const mes = MES[m[2].toLowerCase()];
  let fin = Date.UTC(base.getUTCFullYear(), mes - 1, Number(m[1]) + 1, 6); // medianoche de Guatemala
  if (fin < base.getTime() - 60 * 24 * HORA) fin = Date.UTC(base.getUTCFullYear() + 1, mes - 1, Number(m[1]) + 1, 6);
  const dias = (fin - base.getTime()) / (24 * HORA);
  // Muy lejos no es del momento; ya pasado no manda sobre la duración normal
  return dias > 0 && dias <= 5 ? fin : null;
}

export function tipoAviso(item) {
  const t = item.titulo;
  if (quedaFuera(item) || VIOLENCIA.test(t) || RESUMENES.test(t)) return null;
  if (AFUERA.test(t.replace(/(carretera|ruta|autopista|camino) a (El Salvador|M[eé]xico|Honduras)/gi, ''))) return null;
  for (const [tipo, re] of TIPOS) {
    if (!re.test(t)) continue;
    if (tipo === 'cierre' && (NO_ES_CIERRE.test(t) || !VIA_O_LUGAR.test(t))) continue;
    // Un choque solo entra si dice en qué vía fue y que afecta el paso: así ayuda a decidir por dónde ir
    if (tipo === 'choque' && !(LUGAR_VIAL.test(t) && /bloque|paso|tr[aá]nsito|tr[aá]fico|carril|cierr|reversible|complica|lento|varad|obstruy|derrumbe|deslizamiento/i.test(`${t} ${item.descripcion ?? ''}`))) continue;
    return tipo;
  }
  return null;
}

// Misma emergencia contada por dos medios: titulares parecidos o el mismo kilómetro
const kilometro = (t) => /(?:\bkm\.?|kil[oó]metro) ?(\d{1,3})/i.exec(t)?.[1];
const mismoAviso = (a, b) => esMismaNoticia(a, b) || Boolean(kilometro(a.titulo) && kilometro(a.titulo) === kilometro(b.titulo));

export function elegirAvisos(items, ahora) {
  const t = ahora.getTime();
  const conFecha = items.filter((i) => i.fecha && Date.parse(i.fecha) <= t + 10 * 60_000).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const resueltos = conFecha.filter((i) => RESUELTO.test(i.titulo) && !/reversible/i.test(i.titulo));
  const salida = [];
  for (const it of conFecha) {
    if (resueltos.includes(it)) continue;
    const tipo = tipoAviso(it);
    if (!tipo) continue;
    const publicado = Date.parse(it.fecha);
    const vence = finEscrito(it.titulo, publicado) ?? publicado + DURACION[tipo] * HORA;
    if (vence <= t) continue;
    if (resueltos.some((r) => Date.parse(r.fecha) >= publicado && mismoAviso(r, it))) continue;
    if (salida.some((s) => mismoAviso(s, it))) continue;
    salida.push({ tipo, titulo: it.titulo, enlace: it.enlace, medio: it.medio, fecha: it.fecha, vence: new Date(vence).toISOString() });
  }
  return salida.slice(0, MAX_AVISOS);
}

export async function actualizarAvisos(env, { fuentes, fetchFn = fetch, ahora = new Date() }) {
  const errores = [];
  const listas = await Promise.all(fuentes.filter((f) => f.avisos).map(async (f) => {
    try {
      const res = await fetchFn(f.url, { headers: { 'User-Agent': 'Mozilla/5.0 QuetzalHoy/1.0 (+https://hoy.compoundclub.fyi)' }, signal: AbortSignal.timeout(12_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return parsearRss(await res.text()).slice(0, 30).map((i) => ({ ...i, medio: f.nombre }));
    } catch (err) {
      errores.push(`${f.id}: ${err.message}`);
      return null;
    }
  }));
  const leidas = listas.filter(Boolean);
  // Si ningún medio respondió no se dice "revisado": queda lo anterior, que vence solo
  if (!leidas.length) return { revisado: null, avisos: [], errores };
  const salida = { revisado: ahora.toISOString(), avisos: elegirAvisos(leidas.flat(), ahora), errores };
  await env.DATA.put(CLAVE_AVISOS, JSON.stringify(salida));
  return salida;
}
