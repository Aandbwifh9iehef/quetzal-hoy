import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tipoAviso, elegirAvisos, finEscrito, actualizarAvisos, CLAVE_AVISOS } from '../src/avisos.js';
import { avisosHtml, avisosVigentes, haceCuanto } from '../public/render.js';

const AHORA = new Date('2026-12-30T20:30:00Z');
const it = (titulo, fecha, medio = 'M', extra = {}) => ({ titulo, fecha, medio, enlace: 'https://ejemplo.com/' + encodeURIComponent(titulo), descripcion: '', categorias: [], ...extra });
// Titulares reales del 29 y 30 de diciembre de 2026
const REALES = [
  it('Choque entre dos vehículos en el km 52 de la ruta al Atlántico provoca tránsito lento; habilitan reversible', '2026-12-30T17:00:00Z', 'La Hora'),
  it('Accidente de tránsito bloquea el paso hacia el norte en el kilómetro 52 de la ruta al Atlántico', '2026-12-30T16:30:13Z', 'Radio Sonora'),
  it('Cierres en Villa Nueva se extenderán hasta el 31 de diciembre: estas son las rutas alternas', '2026-12-30T17:10:20Z', 'TV Azteca Guate'),
  it('Carrera San Silvestre 2026: estas son las vías donde se prevé tráfico este 31 de diciembre', '2026-12-30T17:33:23Z', 'TV Azteca Guate'),
  it('Ataque armado en Santiago Sacatepéquez deja un hombre fallecido junto a su motocicleta', '2026-12-30T04:00:27Z'),
  it('Tragedia en Brasil: futbolista muere junto a su hijo y otros dos familiares en accidente marítimo', '2026-12-30T18:27:08Z'),
  it('Motorista resulta herido tras derrapar en Villa Nueva', '2026-12-30T17:53:57Z'),
  it('Provial refuerza el llamado a la prevención a una semana del cierre de 2026', '2026-12-30T15:00:00Z'),
  it('Accidentes de tránsito complican circulación en carreteras durante fiestas de fin de año', '2026-12-30T15:00:00Z'),
  it('Bolsa de Nueva York cierra en rojo', '2026-12-30T20:00:00Z')
];

test('de los titulares reales quedan solo los que ayudan a moverse, sin repetir el mismo choque', () => {
  const r = elegirAvisos(REALES, AHORA);
  assert.deepEqual(r.map((a) => [a.tipo, a.medio]), [['cierre', 'TV Azteca Guate'], ['cierre', 'TV Azteca Guate'], ['choque', 'La Hora']]);
});

test('cada aviso vence: el choque a las 4 horas y el cierre cuando dice el titular', () => {
  const r = elegirAvisos(REALES, AHORA);
  assert.equal(r.find((a) => a.tipo === 'choque').vence, '2026-12-30T21:00:00.000Z');
  assert.equal(r.find((a) => /Villa Nueva/.test(a.titulo)).vence, '2027-01-01T06:00:00.000Z');
  assert.equal(elegirAvisos(REALES, new Date('2026-12-30T21:01:00Z')).some((a) => a.tipo === 'choque'), false);
  assert.deepEqual(elegirAvisos(REALES, new Date('2027-01-01T06:01:00Z')), []);
});

test('si otro medio dice que ya reabrieron el paso, el aviso se quita', () => {
  const r = elegirAvisos([...REALES, it('Reabren el paso en el kilómetro 52 de la ruta al Atlántico tras accidente', '2026-12-30T18:00:00Z')], AHORA);
  assert.equal(r.some((a) => a.tipo === 'choque'), false);
});

test('tipos: servicios, clima y horarios entran; violencia, balances y otros países no', () => {
  assert.equal(tipoAviso(it('Habrá corte de agua en zonas 1 y 2 este jueves')), 'servicio');
  assert.equal(tipoAviso(it('Conred declara alerta naranja por el volcán de Fuego')), 'clima');
  assert.equal(tipoAviso(it('Renap no atenderá el 1 de enero: estos son los horarios')), 'horario');
  assert.equal(tipoAviso(it('Bloqueo de transportistas en la ruta Interamericana')), 'cierre');
  assert.equal(tipoAviso(it('Choque en carretera a El Salvador complica el tránsito')), 'choque');
  for (const t of ['Capturan a tres en bloqueo de la ruta al Pacífico', 'Terremoto sacude Japón', 'Cierre de año: lo mejor de 2026', 'Balance: accidentes en la ruta al Atlántico suben 5%', 'Choque deja un herido en zona 7']) assert.equal(tipoAviso(it(t)), null, t);
});

test('finEscrito pasa de año y no acepta fechas lejanas o pasadas', () => {
  const p = Date.parse('2026-12-30T17:00:00Z');
  assert.equal(new Date(finEscrito('cerrado hasta el 2 de enero', p)).toISOString(), '2027-01-03T06:00:00.000Z');
  assert.equal(finEscrito('cerrado hasta el 15 de marzo', p), null);
  assert.equal(finEscrito('ocurrió el 28 de diciembre', p), null);
});

test('si ningún medio responde no se guarda nada; si responde uno, se guarda con la hora', async () => {
  const m = new Map(), env = { DATA: { put: async (k, v) => m.set(k, v) } };
  const fuentes = [{ id: 'a', nombre: 'A', url: 'https://a', avisos: true }, { id: 'b', nombre: 'B', url: 'https://b', avisos: true }, { id: 'c', nombre: 'C', url: 'https://c' }];
  await actualizarAvisos(env, { fuentes, fetchFn: async () => ({ ok: false, status: 500 }), ahora: AHORA });
  assert.equal(m.size, 0);
  const rss = '<rss><channel><item><title>Bloqueo en la calzada Roosevelt</title><link>https://a/1</link><pubDate>Wed, 30 Dec 2026 20:00:00 +0000</pubDate></item></channel></rss>';
  const vistos = [];
  const r = await actualizarAvisos(env, { fuentes, fetchFn: async (u) => { vistos.push(u); return u === 'https://a' ? { ok: true, text: async () => rss } : { ok: false, status: 403 }; }, ahora: AHORA });
  assert.deepEqual(vistos, ['https://a', 'https://b']);
  assert.equal(r.avisos.length, 1);
  assert.equal(JSON.parse(m.get(CLAVE_AVISOS)).revisado, AHORA.toISOString());
});

test('la pantalla quita los vencidos, dice hace cuánto y avisa si está atrasada', () => {
  const resp = { revisado: '2026-12-30T20:00:00Z', avisos: elegirAvisos(REALES, AHORA) };
  assert.match(avisosHtml(resp, AHORA.getTime()), /Pasando ahora[\s\S]*hace 3 h[\s\S]*Revisado a las 14:00/);
  assert.equal(avisosVigentes(resp.avisos, Date.parse('2026-12-30T21:30:00Z')).length, 2);
  assert.match(avisosHtml(resp, Date.parse('2026-12-30T22:00:00Z')), /Puede haber cambiado/);
  assert.equal(avisosHtml(resp, Date.parse('2027-01-02T00:00:00Z')), '');
  assert.equal(avisosHtml({ revisado: null, avisos: [] }), '');
  assert.equal(haceCuanto('2026-12-30T20:29:30Z', AHORA.getTime()), 'hace un momento');
});

test('titulares reales del 14 al 30 de diciembre y falsos amigos', () => {
  const tipo = (titulo) => tipoAviso({ titulo, descripcion: '' });
  assert.equal(tipo('Empagua anuncia interrupción del servicio de agua en cinco zonas de la capital por mantenimiento'), 'servicio');
  assert.equal(tipo('EEGSA anuncia mantenimientos programados: estos sectores tendrán interrupciones de energía eléctrica'), 'servicio');
  assert.equal(tipo('Precaución: camión quedó varado en ruta al Atlántico'), 'choque');
  assert.equal(tipo('Accidente de tránsito bloquea el paso hacia el norte en el kilómetro 52 de la ruta al Atlántico'), 'choque');
  assert.equal(tipo('Derrumbe bloquea carretera en San Marcos'), 'cierre');
  assert.equal(tipo('Paso a desnivel de la calzada Roosevelt estará cerrado por trabajos'), 'cierre');
  for (const t of ['Congreso: diputados denuncian bloqueo a la reforma', 'Bloqueo de cuentas a exfuncionario por lavado', 'Investigan desvío de fondos en municipalidad', 'Tormenta política por la elección de magistrados', 'Apagón deja sin luz a millones en Cuba', 'Controlan incendio en barranco utilizado como basurero en zona 7']) assert.equal(tipo(t), null, t);
});
