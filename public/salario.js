// "¿Te pagan el mínimo?": compara lo que cobra la persona con el salario mínimo de su actividad y lugar.
// Lo usan la pestaña Fechas y la página /salario-minimo-guatemala. Nada de lo que se escribe sale del celular.
import { leerNumero } from '/prestamo.js';
import { resultadoSalario } from '/render.js';

function revisar() {
  const caja = document.getElementById('revisor-salario');
  if (!caja) return;
  const v = (id) => document.getElementById(id).value;
  const [guatemala, resto] = v('s-actividad').split('|').map(Number);
  document.getElementById('s-resultado').innerHTML = resultadoSalario(leerNumero(v('s-pago')), v('s-lugar') === 'resto' ? resto : guatemala);
}
for (const tipo of ['input', 'change']) document.addEventListener(tipo, (e) => { if (e.target.closest?.('#revisor-salario')) revisar(); });
