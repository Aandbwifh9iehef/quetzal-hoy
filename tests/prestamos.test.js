import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { prestamo, saldarTarjeta } from '../src/calculadoras.js';
import { leerNumero } from '../public/prestamo.js';
import { prestamosHtml, resultadoPrestamo } from '../public/render.js';
import { paginaPrestamos } from '../src/paginas.js';

const lee = (r) => JSON.parse(readFileSync(new URL('../' + r, import.meta.url), 'utf8'));
const P = lee('data/prestamos.json');

test('cuota nivelada: Q100,000 al 12% en 12 meses son Q8,884.88', () => {
  assert.equal(prestamo({ monto: 100000, tasaAnual: 12, meses: 12 }).cuota, 8884.88);
  assert.deepEqual(prestamo({ monto: 1200, tasaAnual: 0, meses: 12 }), { cuota: 100, total: 1200, intereses: 0 });
  assert.equal(prestamo({ monto: 0, tasaAnual: 10, meses: 12 }), null);
  assert.equal(prestamo({ monto: 1000, tasaAnual: 10, meses: 0 }), null);
});

test('tarjeta: Q1,000 al 5% con Q500 al mes termina en 3 meses y cobra Q81.38', () => {
  // mes 1: 1050-500=550; mes 2: 577.5-500=77.5; mes 3: 81.375
  assert.deepEqual(saldarTarjeta({ saldo: 1000, tasaMensual: 5, pago: 500 }), { meses: 3, total: 1081.38, intereses: 81.38 });
  assert.equal(saldarTarjeta({ saldo: 5000, tasaMensual: 5, pago: 250 }), null);
});

test('cada tasa trae fuente, fecha y enlace, y ninguna es disparatada', () => {
  assert.match(P.promedios.url, /banguat\.gob\.gt/);
  for (const f of P.promedios.filas) assert.ok(f.tasa > 0 && f.tasa < 100);
  for (const f of P.tarjetas.filas) assert.ok(f.min > 0 && f.min <= f.max && f.max < 10, f.entidad);
  for (const f of P.vivienda.filas) { assert.ok(f.tasa > 3 && f.tasa < 20); assert.match(f.url, /^https:/); assert.match(f.fecha, /^\d{4}-\d{2}-\d{2}$/); }
});

test('la pantalla y la página de préstamos muestran tasas con fuente y nunca recomiendan', () => {
  const h = Object.values(prestamosHtml(P)).join('');
  assert.match(h, /47\.6% al año/); assert.match(h, /tasas\.gt, 23 dic 2026/); assert.match(h, /desde<\/span> 8\.50%/);
  assert.doesNotMatch(h, /te conviene|recomend/i);
  assert.match(resultadoPrestamo(prestamo({ monto: 10000, tasaAnual: 18.8, meses: 24 }), 10000, 24), /Q\s503\.12[\s\S]*Q\s120\.75/);
  assert.match(paginaPrestamos(P, lee('site.config.json')), /<h1>Tasas de interés de préstamos en Guatemala<\/h1>/);
});

test('cada video existe, pesa menos de 2 MB y dura menos de un minuto', () => {
  const { videos } = lee('data/videos.json');
  assert.equal(videos.length, 3);
  for (const v of videos) {
    assert.ok(statSync(new URL(`../public/videos/${v.id}.mp4`, import.meta.url)).size < 2e6);
    assert.ok(existsSync(new URL(`../public/videos/${v.id}.webp`, import.meta.url)));
    assert.ok(v.segundos < 60 && v.titulo && v.fuente);
  }
});

test('leerNumero entiende los montos como los escribe la gente', () => {
  for (const [t, n] of [['1,000', 1000], ['10,000.50', 10000.5], ['1.000,50', 1000.5], ['12,5', 12.5], ['1 000', 1000], ['Q50', 50], ['Q 1,234,567', 1234567], ['18.8%', 18.8], ['.5', 0.5], ['0', 0], ['', null], ['abc', null], ['-5', null], ['.', null], ['1.2.3', null]]) assert.equal(leerNumero(t), n, t);
});

test('el service worker saca la copia antes de entregar la respuesta', () => {
  const sw = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
  assert.equal(sw.match(/\.clone\(\)/g).length, 1);
  assert.doesNotMatch(sw, /then\([^\n]*clone\(\)/);
});
