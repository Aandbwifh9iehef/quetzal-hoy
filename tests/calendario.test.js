import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { estadoBancos, proximasFechas, construirCalendario, sumarDias } from '../src/calendario.js';

const cal = JSON.parse(readFileSync(new URL('../data/calendario.json', import.meta.url), 'utf8'));

test('cada dato del calendario tiene fecha válida, fuente y enlace', () => {
  const iso = /^\d{4}-\d{2}-\d{2}$/;
  for (const x of [...cal.bancos, ...cal.pagos]) {
    assert.match(x.fecha, iso, x.titulo);
    assert.ok(x.fuente && iso.test(x.fechaFuente) && /^https:\/\//.test(x.url), x.titulo);
  }
  for (const x of [...cal.especiales, cal.asuetos, cal.clasesFuente, cal.salario, cal.telefonos]) assert.ok(x.fuente && iso.test(x.fechaFuente) && /^https:\/\//.test(x.url), x.fuente);
  for (const x of [...cal.asuetos.dias, ...cal.clases]) assert.equal(sumarDias(x.fecha, 0), x.fecha, x.titulo);
});

test('estado de los bancos: aviso publicado, fin de semana, asueto sin aviso y día normal', () => {
  const e = (f) => estadoBancos(cal, f).estado;
  assert.equal(e('2026-12-30'), 'normal');
  assert.equal(e('2026-12-31'), 'mediodia');
  assert.equal(e('2027-01-01'), 'cerrado');
  assert.equal(e('2027-01-02'), 'finde');
  assert.equal(e('2027-03-25'), 'posible', 'sin aviso oficial no se afirma el cierre');
});

test('las fechas pasadas desaparecen y las próximas van en orden y sin repetir', () => {
  const p = proximasFechas(cal, '2026-12-30', 4, 60);
  assert.deepEqual(p.map((x) => x.fecha), ['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-11']);
  const c = construirCalendario(cal, '2027-01-05');
  assert.equal(c.semana.length, 7);
  assert.equal(c.especiales.length, 0, 'los horarios de Año Nuevo ya no se muestran');
  assert.ok(c.asuetos.dias.every((a) => a.fecha >= '2027-01-05'));
  assert.ok(c.pagos.every((a) => a.fecha >= '2027-01-05'));
  assert.equal(construirCalendario(cal, '2027-06-28').clases[0].titulo, 'Vacaciones de medio año', 'un rango sigue visible hasta que termina');
});
