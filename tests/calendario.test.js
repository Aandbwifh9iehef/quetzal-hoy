import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { estadoBancos, proximasFechas, construirCalendario, sumarDias } from '../src/calendario.js';
import { calendarioAlDia, fechasHtml, proximosHtml, agendaHtml, escenaHoy, salarioHoyHtml, resultadoSalario } from '../public/render.js';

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

test('un calendario guardado de otro día se corre a hoy y los pagos propios siempre se ven', () => {
  const guardado = construirCalendario(cal, '2026-12-30');
  const c = calendarioAlDia(guardado, '2027-01-02');
  assert.equal(c.semana[0].fecha, '2027-01-02');
  assert.equal(c.semana.length, 4);
  assert.ok([...c.pagos, ...c.asuetos.dias].every((x) => x.fecha >= '2027-01-02'));
  assert.match(fechasHtml(c), /Bancos en los próximos 4 días/);
  const mio = [{ id: 'a', titulo: 'Mi luz', fecha: '2027-02-05', tipo: 'Tuyo' }];
  for (const viejo of [null, guardado]) {
    const t = calendarioAlDia(viejo, '2027-02-01');
    assert.match(proximosHtml(t, mio), /Mi luz/);
    assert.match(proximosHtml(t, mio), /btn-agregar-pago/);
    assert.match(agendaHtml(t), /No pudimos cargar/);
    assert.match(escenaHoy(t, '2027-02-01', 9), /Guatemala, al día/);
  }
  assert.equal(calendarioAlDia(guardado, '2026-12-30'), guardado);
});

test('salario: compara con el mínimo, da el teléfono si falta y sale de Hoy cuando deja de ser novedad', () => {
  const c = construirCalendario(cal, '2027-01-05');
  assert.match(salarioHoyHtml(c), /4,572\.46/);
  assert.equal(salarioHoyHtml(construirCalendario(cal, '2027-02-01')), '');
  assert.match(resultadoSalario(4000, 4572.46), /Faltan Q\s572\.46[\s\S]*tel:1511/);
  assert.match(resultadoSalario(4572.46, 4572.46), /Sí llega/);
  assert.match(resultadoSalario(null, 4572.46), /Escribe/);
  assert.match(fechasHtml(c), /Subió Q\s320\.18 al mes en Guatemala y Q\s305\.35/);
});
