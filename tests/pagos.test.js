import { test } from 'node:test';
import assert from 'node:assert/strict';
import { proximoPago, cuando, reglaMensual, enlacesRecordatorio } from '../public/pagos.js';
import { icsRecordatorio } from '../src/recordatorio.js';

test('próximo pago: este mes, el siguiente, atrasado y meses cortos', () => {
  assert.equal(proximoPago({ dia: 5, desde: '2026-12-30' }, '2026-12-30'), '2027-01-05', 'el 5 ya pasó cuando lo anotó');
  assert.equal(proximoPago({ dia: 30, desde: '2026-12-30' }, '2026-12-30'), '2026-12-30');
  assert.equal(proximoPago({ dia: 28, desde: '2026-12-10' }, '2026-12-30'), '2026-12-28', 'sigue pendiente');
  assert.equal(proximoPago({ dia: 28, desde: '2026-12-10', pagado: '2026-12' }, '2026-12-30'), '2027-01-28');
  assert.equal(proximoPago({ dia: 31, desde: '2027-02-01' }, '2027-02-10'), '2027-02-28');
  assert.equal(proximoPago({ dia: 5, desde: '2026-01-01' }, '2026-12-30'), '2027-01-05', 'no acumula meses viejos');
  assert.equal(cuando('2026-12-31', '2026-12-30'), 'Mañana');
  assert.equal(cuando('2027-01-05', '2026-12-30'), 'En 6 días');
});

test('recordatorio: archivo de calendario válido, mensual y sin enlaces en el título', () => {
  const pide = (q) => icsRecordatorio(new URLSearchParams(q), new Date('2026-12-30T20:00:00Z'));
  const ics = pide({ t: 'Luz, casa', f: '2027-01-31', d: '31' });
  assert.match(ics, /DTSTART;VALUE=DATE:20270131\r\nDTEND;VALUE=DATE:20270201\r\nSUMMARY:Luz\\, casa\r\nRRULE:FREQ=MONTHLY;BYMONTHDAY=28,29,30,31;BYSETPOS=-1/);
  assert.match(ics, /TRIGGER:-PT15H/);
  assert.doesNotMatch(pide({ t: 'A\r\nBEGIN:VEVENT', f: '2027-01-31' }), /\r\nBEGIN:VEVENT[^\r]*\r\nBEGIN:VEVENT/);
  for (const malo of [{ f: '2027-01-31' }, { t: 'x', f: '2027-02-31' }, { t: 'http://x.com', f: '2027-01-31' }, { t: 'x', f: '2027-01-31', d: '40' }]) assert.equal(pide(malo), null);
  assert.equal(reglaMensual(5), 'FREQ=MONTHLY;BYMONTHDAY=5');
  assert.match(enlacesRecordatorio({ titulo: 'Luz', fecha: '2027-01-05', dia: 5 }).google, /dates=20270105\/20270106&recur=/);
});
