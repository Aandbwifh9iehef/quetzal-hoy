// Guiones de los videos de un minuto. Las cifras salen de public/prestamo.js y de data/: si una tasa cambia,
// se corre `node scripts/videos/hacer.cjs` y el video queda al día.
import { readFileSync } from 'node:fs';
import { prestamo, saldarTarjeta } from '../../public/prestamo.js';
const datos = JSON.parse(readFileSync(new URL('../../data/prestamos.json', import.meta.url), 'utf8'));
const Q = (n) => 'Q' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const personal = datos.promedios.filas.find((f) => f.id === 'consumo').tasa;
const t = (pago) => saldarTarjeta({ saldo: 5000, tasaMensual: 5, pago });
const [bajo, medio, alto] = [t(260), t(400), t(600)];
const [corto, largo] = [prestamo({ monto: 10000, tasaAnual: personal, meses: 24 }), prestamo({ monto: 10000, tasaAnual: personal, meses: 48 })];

// Cada escena: segundos en pantalla y líneas. g = grande, c = cifra, b = barras, s = señal numerada
export const GUIONES = [
  {
    id: 'tarjeta', foto: 'ciudad-noche', titulo: 'Debes Q5,000 en la tarjeta. ¿Cuánto terminas pagando?',
    texto: 'Lo que cambia cuando pagas un poco más cada mes.',
    fuente: 'Ejemplo con 5% de interés al mes, sin comisiones y sin volver a usar la tarjeta. Tasas de cada banco en la pestaña Dinero.',
    escenas: [
      { dura: 3.6, lineas: [['g', 'Debes Q5,000 en la tarjeta.'], ['t', '¿Cuánto terminas pagando?']] },
      { dura: 4.2, lineas: [['t', 'Muchas tarjetas en Guatemala cobran cerca de'], ['c', '5% al mes'], ['t', 'sobre lo que no pagas.']] },
      { dura: 5.4, lineas: [['t', `Si pagas ${Q(260)} al mes`], ['c', `${Math.floor(bajo.meses / 12)} años y ${bajo.meses % 12} meses`], ['t', `para terminar, y ${Q(bajo.intereses)} solo de interés.`]] },
      { dura: 5, lineas: [['t', `Si pagas ${Q(600)} al mes`], ['c', `${alto.meses} meses`], ['t', `y ${Q(alto.intereses)} de interés.`]] },
      { dura: 5.6, lineas: [['g', 'La misma deuda, tres pagos'], ['b', [[`${Q(260)} al mes`, bajo.intereses, Q(bajo.intereses)], [`${Q(400)} al mes`, medio.intereses, Q(medio.intereses)], [`${Q(600)} al mes`, alto.intereses, Q(alto.intereses)]]], ['p', 'Lo que pagas de interés']] },
      { dura: 5, lineas: [['g', 'Paga más que el mínimo.'], ['t', 'Y si puedes, paga todo antes de la fecha límite: así no te cobran interés.']] },
      { dura: 3.4, fin: true, lineas: [['g', 'Haz la cuenta con tu tarjeta'], ['t', 'En Al cambio, pestaña Dinero']] }
    ]
  },
  {
    id: 'cuota', foto: 'atitlan', titulo: 'La cuota baja puede salir más cara',
    texto: 'Mismo préstamo, distinto plazo.',
    fuente: `Ejemplo con ${personal}% al año, promedio de préstamos personales de ${datos.promedios.periodo.toLowerCase()} (Banguat). Sin seguros ni comisiones.`,
    escenas: [
      { dura: 3.6, lineas: [['g', 'Te ofrecen una cuota más baja.'], ['t', '¿Es mejor?']] },
      { dura: 4, lineas: [['t', 'Pides prestado'], ['c', 'Q10,000'], ['t', `al ${personal}% al año.`]] },
      { dura: 4.8, lineas: [['t', 'A 2 años pagas'], ['c', `${Q(corto.cuota)} al mes`], ['t', `En total devuelves ${Q(corto.total)}.`]] },
      { dura: 4.8, lineas: [['t', 'A 4 años pagas'], ['c', `${Q(largo.cuota)} al mes`], ['t', `En total devuelves ${Q(largo.total)}.`]] },
      { dura: 5.2, lineas: [['g', 'Lo que pagas de interés'], ['b', [['A 2 años', corto.intereses, Q(corto.intereses)], ['A 4 años', largo.intereses, Q(largo.intereses)]]], ['p', `${Q(largo.total - corto.total)} más por el mismo dinero`]] },
      { dura: 5, lineas: [['g', 'Pregunta siempre dos cosas:'], ['s', '¿Cuánto pago en total?'], ['s', '¿Cobran algo si pago antes?']] },
      { dura: 3.4, fin: true, lineas: [['g', 'Calcula tu préstamo'], ['t', 'En Al cambio, pestaña Dinero']] }
    ]
  },
  {
    id: 'estafa', foto: 'volcanes', titulo: 'Cuatro señales de una estafa',
    texto: 'Para revisar antes de mandar dinero a alguien.',
    fuente: 'Más señales y dónde verificar a una entidad, en la pestaña Dinero.',
    escenas: [
      { dura: 3.6, lineas: [['g', '"Duplica tu dinero en una semana"'], ['t', 'Si te dicen esto, para.']] },
      { dura: 4.4, num: 1, lineas: [['g', 'Te prometen una ganancia segura'], ['t', 'Nadie puede garantizar que vas a ganar mucho en poco tiempo.']] },
      { dura: 4.4, num: 2, lineas: [['g', 'Te apuran'], ['t', '"Solo hoy", "quedan pocos cupos". La prisa es para que no preguntes.']] },
      { dura: 4.4, num: 3, lineas: [['g', 'Te piden pagar para darte un préstamo'], ['t', 'Si hay que depositar antes para que te presten, es estafa.']] },
      { dura: 4.4, num: 4, lineas: [['g', 'La cuenta es de una persona'], ['t', 'Una empresa autorizada recibe el dinero a su nombre y te da recibo.']] },
      { dura: 5, lineas: [['g', 'Antes de pagar, verifica'], ['t', 'Busca el nombre en la lista de la Superintendencia de Bancos.']] },
      { dura: 3.4, fin: true, lineas: [['g', 'Compártelo con alguien'], ['t', 'Al cambio. Guatemala, al día']] }
    ]
  }
];
