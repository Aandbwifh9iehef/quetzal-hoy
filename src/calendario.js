// Calendario útil: bancos, asuetos, pagos y clases. Los datos viven en data/calendario.json.
// Aquí se calcula qué toca hoy y qué viene; el HTML sale de public/render.js.

export function sumarDias(iso, n) {
  const d = new Date(iso + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

const diaSemana = (iso) => new Date(iso + 'T12:00:00Z').getUTCDay();

// Estado de los bancos un día cualquiera. Manda lo publicado para bancos; si no hay aviso, se dice con honestidad.
export function estadoBancos(cal, iso) {
  const aviso = cal.bancos.find((b) => b.fecha === iso);
  if (aviso) return { fecha: iso, estado: aviso.estado, titulo: aviso.titulo, detalle: aviso.detalle, fuente: aviso.fuente, fechaFuente: aviso.fechaFuente, url: aviso.url };
  const dia = diaSemana(iso);
  if (dia === 0 || dia === 6) return { fecha: iso, estado: 'finde', titulo: 'Horario de fin de semana', detalle: 'Cambia según la agencia. Confirma con tu banco antes de ir.' };
  const asueto = cal.asuetos.dias.find((a) => a.fecha === iso);
  if (asueto) return { fecha: iso, estado: 'posible', titulo: asueto.medio ? 'Posible cierre a mediodía' : 'Posible cierre', detalle: `Es asueto nacional: ${asueto.titulo}. Todavía no tenemos el aviso oficial para bancos.` };
  return { fecha: iso, estado: 'normal', titulo: 'Horario normal', detalle: 'No hay avisos de cierre para este día. La hora depende de cada agencia.' };
}

export function proximasFechas(cal, hoy, n = Infinity, dias = Infinity) {
  const limite = dias === Infinity ? '9999-12-31' : sumarDias(hoy, dias);
  const conBanco = new Set(cal.bancos.map((b) => b.fecha));
  const todas = [
    ...cal.bancos.map((x) => ({ ...x, tipo: 'banco' })),
    ...cal.asuetos.dias.filter((x) => !conBanco.has(x.fecha)).map((x) => ({ ...x, titulo: `Asueto: ${x.titulo}`, tipo: 'asueto' })),
    ...cal.pagos.map((x) => ({ ...x, tipo: 'pago' })),
    ...cal.clases.map((x) => ({ ...x, tipo: 'clases' }))
  ];
  return todas
    .filter((x) => (x.hasta ?? x.fecha) >= hoy && x.fecha <= limite)
    .sort((a, b) => a.fecha.localeCompare(b.fecha))
    .slice(0, n);
}

export function construirCalendario(cal, hoy) {
  return {
    hoy,
    semana: Array.from({ length: 7 }, (_, i) => estadoBancos(cal, sumarDias(hoy, i))),
    bancosNota: hoy < '2028-01-01' ? cal.bancosNota : '',
    especiales: cal.especiales.filter((e) => e.desde <= hoy && hoy <= e.hasta),
    proximas: proximasFechas(cal, hoy, 4, 60),
    asuetos: { ...cal.asuetos, dias: cal.asuetos.dias.filter((a) => a.fecha >= hoy) },
    pagos: cal.pagos.filter((p) => p.fecha >= hoy),
    clases: cal.clases.filter((c) => (c.hasta ?? c.fecha) >= hoy),
    clasesFuente: cal.clasesFuente,
    salario: cal.salario,
    telefonos: cal.telefonos
  };
}
