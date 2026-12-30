// Cuentas de préstamos y tarjetas. Las usan el navegador y las pruebas.
const redondear = (n) => Math.round(n * 100) / 100;
const validar = (...v) => v.every((x) => typeof x === 'number' && Number.isFinite(x) && x >= 0);

// Préstamo con cuota nivelada (la misma cada mes), interés mensual sobre lo que se debe. Sin seguros ni comisiones
export function prestamo({ monto, tasaAnual, meses }) {
  if (!validar(monto, tasaAnual, meses) || meses < 1 || monto === 0) return null;
  const r = tasaAnual / 100 / 12;
  const n = Math.floor(meses);
  const cuota = r === 0 ? monto / n : (monto * r) / (1 - Math.pow(1 + r, -n));
  return { cuota: redondear(cuota), total: redondear(cuota * n), intereses: redondear(cuota * n - monto) };
}

// Tarjeta: cuántos meses tarda en quedar en cero con un pago fijo. null si el pago no alcanza ni para el interés
export function saldarTarjeta({ saldo, tasaMensual, pago }) {
  if (!validar(saldo, tasaMensual, pago) || saldo === 0) return null;
  const r = tasaMensual / 100;
  if (pago <= saldo * r) return null;
  let debe = saldo, meses = 0, total = 0;
  while (debe > 0.005 && meses < 1200) { debe = debe * (1 + r); const p = Math.min(pago, debe); debe -= p; total += p; meses++; }
  return { meses, total: redondear(total), intereses: redondear(total - saldo) };
}
