import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { escalaGrafica, cambioPeriodo, graficaSvg, temaNoticia, tarjetaNoticia, contenidoPortada, noticiasHtml, mesesHtml, cifraTitular, principales, hoyGuatemala, RANGO_MINIMO } from '../public/render.js';
import { anotarAntiguedad } from '../src/indicadores.js';
import { construirRespuesta } from '../src/tipo-cambio.js';
import { construirCalendario } from '../src/calendario.js';

const leer = (f) => JSON.parse(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const serie = (vals) => vals.map((v, i) => ({ fecha: `2026-11-${String(16 + i).padStart(2, '0')}`, valor: v }));

test('la gráfica nunca muestra un rango menor al mínimo', () => {
  const s = serie([7.640, 7.641, 7.6435, 7.647]);
  const { min, max } = escalaGrafica(s);
  assert.ok(Math.abs(max - min - RANGO_MINIMO) < 1e-9, `rango ${max - min}`);
  assert.ok(min < 7.640 && max > 7.647, 'los datos quedan dentro');
  const grande = escalaGrafica(serie([7.50, 7.70]));
  assert.ok(grande.max - grande.min > 0.2, 'si el cambio es grande, se respeta');
});

test('cambio del período en texto', () => {
  assert.equal(cambioPeriodo(serie([7.640, 7.647]), '7d'), '+Q\u00a00.007 en 7 días');
  assert.equal(cambioPeriodo(serie([7.70, 7.64]), '1m'), '−Q\u00a00.060 en 1 mes');
  assert.equal(cambioPeriodo(serie([7.6478, 7.6479]), '1a'), 'Sin cambio en 1 año');
  assert.match(graficaSvg(serie([7.640, 7.647]), '7d'), /<p class="grafica__cambio">\+Q\s0\.007 en 7 días<\/p>/);
});

test('categoría de noticias por puntos: café y exportaciones es Comercio, no Bancos', () => {
  const cafe = { titulo: '¿Por qué el café desplazó al vestuario en las exportaciones de Guatemala? Banguat y empresarios explican las razones', medio: 'Prensa Libre' };
  assert.equal(temaNoticia(cafe).nombre, 'Comercio');
  assert.equal(temaNoticia({ titulo: 'La Junta Monetaria mantiene la tasa líder en 3.50%', medio: 'Prensa Libre' }).nombre, 'Bancos y crédito');
  assert.equal(temaNoticia({ titulo: 'Gasolinas bajan hasta Q3.82 en Guatemala', medio: 'Prensa Libre' }).nombre, 'Combustibles');
  assert.equal(temaNoticia({ titulo: 'Mujeres son propietarias del 43.3% de las microempresas en Guatemala', medio: 'Prensa Libre' }).nombre, 'Empresas');
  assert.equal(temaNoticia({ titulo: 'El vecino quiere trabajar solo cuatro días a la semana', medio: 'República' }).nombre, 'Empleo');
  assert.equal(temaNoticia({ titulo: 'Algo sin palabras conocidas', medio: 'DW' }).nombre, 'Mundo');
});

test('la tarjeta de noticia muestra resumen y "¿Cómo te afecta?" cuando existen', () => {
  const h = tarjetaNoticia({ titulo: 'T', enlace: 'https://x.gt/a', medio: 'M', fecha: '2026-11-22T10:00:00Z', resumen: 'Dos frases. Bien.', afecta: 'Si ahorras, revisa.' });
  assert.match(h, /<p class="noticia__resumen">Dos frases\. Bien\.<\/p>/);
  assert.match(h, /<strong>¿Cómo te afecta\?<\/strong> Si ahorras, revisa\./);
  assert.match(h, /Resumen automático/);
  const solo = tarjetaNoticia({ titulo: 'T', enlace: 'https://x.gt/a', medio: 'M', resumen: null, afecta: null });
  assert.doesNotMatch(solo, /noticia__resumen|Cómo te afecta|Resumen automático/);
});

test('el contenido de la portada llena Hoy, Noticias e Invertir sin "Cargando"', () => {
  const hoy = '2026-11-22';
  const tipoCambio = construirRespuesta(leer('data/tipo-cambio-historial.json').datos);
  const noticias = { disponible: true, fecha: hoy, guatemala: [{ titulo: 'Gasolinas bajan', enlace: 'https://x.gt', medio: 'Prensa Libre', fecha: hoy, resumen: 'Bajan. Otra.', afecta: 'Si manejas, ahorras.' }], mundo: [] };
  const piezas = contenidoPortada({
    hoy, tipoCambio, noticias,
    indicadores: { indicadores: anotarAntiguedad(leer('data/indicadores.json').indicadores, hoy) },
    dato: { fecha: hoy, dato: { titulo: 'Dato', texto: 'Texto.', fuente: 'Banguat' } },
    inversiones: leer('data/inversiones.json'),
    calendario: construirCalendario(leer('data/calendario.json'), hoy)
  });
  for (const id of ['card-tipo-cambio', 'card-convertidor', 'card-proximos', 'escena-hoy', 'lista-indicadores', 'card-dato-del-dia', 'card-agenda', 'fechas-contenido', 'titulares-hoy', 'noticias-contenido', 'lista-opciones', 'tabla-plazo-fijo', 'tabla-ahorro', 'card-bonos', 'lista-estafas', 'lista-verificar']) {
    assert.ok(piezas[id] && piezas[id].length > 50, `falta ${id}`);
    assert.doesNotMatch(piezas[id], /Cargando|undefined|NaN/, id);
  }
  assert.match(piezas['card-tipo-cambio'], /class="sello"/, 'el dólar lleva su sello');
  assert.match(piezas['noticias-contenido'], /¿Cómo te afecta\?/);
});

test('temas que no son de dinero', () => {
  const tema = (titulo) => temaNoticia({ titulo, medio: 'La Hora' }).nombre;
  assert.equal(tema('Fiscal Cecilio Recinos sufre segundo atentado en Suchitepéquez'), 'Justicia y seguridad');
  assert.equal(tema('Clima en Guatemala para Año Nuevo 2027: ¿qué pronostica el Insivumeh?'), 'Clima');
  assert.equal(tema('TSE definirá por sorteo las posiciones en papeletas electorales'), 'Política');
  assert.equal(temaNoticia({ titulo: 'Algo sin palabras conocidas', medio: 'BBC Mundo' }).nombre, 'Mundo');
});

test('las noticias salen por sección, y los días viejos (solo guatemala y mundo) se siguen viendo', () => {
  const n = (titulo) => ({ titulo, enlace: 'https://x.gt/' + titulo, medio: 'M', fecha: '2026-12-30T10:00:00Z' });
  const nuevo = { disponible: true, fecha: '2026-12-30', generado: '2026-12-30T18:00:05Z', avisos: [n('a')], guatemala: [n('g'), n('g2')], dinero: [n('d')], mundo: [n('m')] };
  const h = noticiasHtml(nuevo);
  assert.equal(h.fecha, 'Actualizado el 30 dic 2026 a las 12:00');
  for (const id of ['avisos', 'guatemala', 'dinero', 'mundo']) assert.match(h.contenido, new RegExp(`id="n-${id}"`));
  assert.deepEqual(principales(nuevo).map((x) => x.titulo), ['g', 'a', 'd', 'm']);
  const viejo = { disponible: true, fecha: '2026-11-22', guatemala: [n('g')], mundo: [n('m')] };
  assert.doesNotMatch(noticiasHtml(viejo).contenido, /n-avisos|undefined/);
  assert.equal(principales(viejo).length, 2);
});

test('hoy en Guatemala no cambia a las 6 de la tarde', () => {
  assert.equal(hoyGuatemala(new Date('2026-12-31T02:00:00Z')), '2026-12-30');
  assert.equal(hoyGuatemala(new Date('2026-12-31T06:00:00Z')), '2026-12-31');
});

test('la cifra del titular: dinero, porcentajes y miles, pero no años ni fechas', () => {
  const c = (x) => cifraTitular(x);
  assert.deepEqual(c('Más de 930 000 vehículos aún deben el impuesto de circulación'), { cifra: '+930 mil', texto: 'vehículos aún deben el impuesto de circulación' });
  assert.deepEqual(c('Economía guatemalteca apunta a un crecimiento de 3.9 % en 2027'), { cifra: '3.9 %', texto: null });
  assert.equal(c('Gasolinas bajan hasta Q3.82 en Guatemala').cifra, 'Q3.82');
  assert.equal(c('La tasa de ahorro de los hogares cae al 9,9%, su nivel más bajo desde 2022').cifra, '9,9%');
  assert.equal(c('Más de 930 mil vehículos tienen pendiente el impuesto y el plazo vence el 30 de diciembre').cifra, '+930 mil');
  assert.equal(c('Exportaciones suman US$1,250 millones en noviembre'), null, 'muy larga para verse en grande');
  for (const x of ['Clima en Guatemala para Año Nuevo 2027: ¿qué pronostica el Insivumeh?', 'Choque en el km 52 de la ruta al Atlántico', 'Hombre de 45 años fue detenido']) assert.equal(c(x), null, x);
});

test('el calendario por meses empieza cada mes en su día y marca las fechas', () => {
  const h = mesesHtml(construirCalendario(leer('data/calendario.json'), '2026-12-30'));
  assert.equal((h.match(/class="mes"/g) ?? []).length, 13, 'de diciembre 2026 a diciembre 2027');
  const enero = h.split('Enero 2027')[1].split('</section>')[0];
  assert.equal((enero.match(/<i><\/i>/g) ?? []).length, 4, 'el 1 de enero de 2027 cae viernes');
  assert.match(enero, /class="dia--banco"[^>]*>1</);
  assert.match(h, /dia--pago dia--hoy"[^>]*>30</);
});

test('fotos: existen, no se repiten en una lista y no salen en noticias de muertes', async () => {
  const { FOTOS } = await import('../public/fotos.js');
  const { fotoNoticia, fotoDelDia, ESCENAS, momento } = await import('../public/render.js');
  const { existsSync } = await import('node:fs');
  const hay = (f) => existsSync(new URL(`../public/fotos/${f}.webp`, import.meta.url));
  for (const [id, f] of Object.entries(FOTOS)) {
    assert.ok(hay(id) && hay(id + '-c'), id);
    for (const c of ['velo', 'claro', 'oscuro']) assert.match(f[c], /^#[0-9a-f]{6}$/, `${id} sin ${c}`);
  }
  const codigo = ['public/render.js', 'public/app.js', 'src/paginas.js'].map((x) => readFileSync(new URL('../' + x, import.meta.url), 'utf8')).join('\n');
  const altas = [...Object.values(ESCENAS).flat(), ...[...codigo.matchAll(/(?:escena|portadaFoto)\('([a-z-]+)'/g)].map((m) => m[1])];
  assert.ok(altas.length > 14);
  for (const id of altas) assert.ok(hay(id + '-g') && hay(id + '-v'), id);
  const temas = codigo.slice(codigo.indexOf('const FOTOS_TEMA'), codigo.indexOf('const SIN_FOTO'));
  for (const [, id] of temas.matchAll(/[\[,] ?'([a-z-]+)'/g)) assert.ok(FOTOS[id], id);
  const usadas = new Set();
  const n = { titulo: 'Suben las gasolinas en Guatemala' };
  assert.equal(fotoNoticia(n, 'dinero', usadas), 'camionetas');
  assert.equal(fotoNoticia(n, 'dinero', usadas), null);
  assert.equal(fotoNoticia({ titulo: 'Choque en carretera deja dos muertos' }, 'avisos', new Set(), true), null);
  assert.deepEqual([6, 12, 17, 22, 3].map(momento), ['amanecer', 'dia', 'tarde', 'noche', 'noche']);
  assert.notEqual(fotoDelDia('2026-12-30', 12), fotoDelDia('2026-12-31', 12));
});

test('la portada dice en una frase qué pasa con los bancos, y desde las 6 de la tarde habla de mañana', async () => {
  const { fraseBancos, avisoHoy, proximos } = await import('../public/render.js');
  const cal = (d) => construirCalendario(leer('data/calendario.json'), d);
  assert.equal(fraseBancos(cal('2026-12-30'), 9), 'Hoy los bancos abren normal. Mañana cierran a mediodía.');
  assert.equal(fraseBancos(cal('2026-12-30'), 20), 'Mañana los bancos cierran a mediodía. El viernes no abren.');
  assert.equal(fraseBancos(cal('2027-01-12'), 9), 'Hoy los bancos abren normal.');
  assert.match(avisoHoy(proximos(cal('2026-12-30')), '2026-12-30'), /Hoy: vence el impuesto/);
  const lista = proximos(cal('2026-12-30'), [{ id: 'a', titulo: 'Luz', fecha: '2027-01-02' }]);
  assert.deepEqual(lista.map((x) => x.fecha), lista.map((x) => x.fecha).slice().sort());
  assert.ok(lista.some((x) => x.titulo === 'Luz'));
});
