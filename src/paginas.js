import { textoCambio } from './compartir.js';
import { bancosHtml, especialesHtml, pagosHtml, asuetosHtml, clasesHtml, mesesHtml, salarioHtml, prestamosHtml, fechaDia, portadaFoto, miniatura } from '../public/render.js';
import { FOTOS } from '../public/fotos.js';

// Páginas HTML servidas por el Worker (indexables): indicadores, cursos, comparador, novedades
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function fechaCorta(iso) {
  const p = String(iso).slice(0, 10).split('-');
  return `${Number(p[2])} ${MESES[Number(p[1]) - 1]} ${p[0]}`;
}

const q = (n, d = 2) => {
  const p = Number(n).toFixed(d).split('.');
  p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return 'Q ' + p.join('.');
};

// Mismo mini-markdown que usa la app: ## títulos, listas, **negritas**, párrafos
export function renderTexto(t) {
  const inl = (s) => esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>');
  return String(t).split(/\n\n+/).map((b) => b.trim()).filter(Boolean).map((b) => {
    if (b.startsWith('## ')) return `<h2>${inl(b.slice(3))}</h2>`;
    if (/^(- |\d+\. )/.test(b)) {
      const ol = /^\d+\. /.test(b);
      return `<${ol ? 'ol' : 'ul'}>${b.split('\n').map((x) => `<li>${inl(x.replace(/^(- |\d+\. )/, ''))}</li>`).join('')}</${ol ? 'ol' : 'ul'}>`;
    }
    return `<p>${inl(b).replace(/\n/g, '<br>')}</p>`;
  }).join('\n');
}

export const ETIQUETA_PATROCINIO = 'Enlace patrocinado';

export const SIGNO = '';

const CORTOS = { 'Banco de Guatemala': 'Banguat', 'Superintendencia de Bancos': 'SIB', 'Ministerio de Energía y Minas': 'MEM', 'Ministerio de Finanzas': 'Minfin', 'Instituto Nacional de Estadística': 'INE' };
// Sello: fuente · fecha, el mismo componente que usa la app
export function sello(fuente, fecha, url) {
  const corta = String(fuente).split(/ \(|, /)[0].trim();
  const texto = `${esc(CORTOS[corta] || corta)}${fecha ? ` · ${esc(fecha)}` : ''}`;
  const titulo = `Fuente: ${esc(fuente)}${fecha ? `, ${esc(fecha)}` : ''}`;
  return url ? `<a class="sello" href="${esc(url)}" target="_blank" rel="noopener" title="${titulo}">${texto}</a>` : `<span class="sello" title="${titulo}">${texto}</span>`;
}


// Todo enlace patrocinado lleva rel="sponsored" y la etiqueta visible, sin excepción
export function enlaceAfiliado(afiliado) {
  if (!afiliado?.url) return '';
  return `<a class="btn-afiliado" href="${esc(afiliado.url)}" target="_blank" rel="sponsored noopener">${esc(afiliado.texto || 'Abrir cuenta')} <span class="eti-patro">${ETIQUETA_PATROCINIO}</span></a>`;
}

export function etiquetaPatrocinioCurso(patrocinio) {
  if (!patrocinio?.nombre) return '';
  const nombre = patrocinio.url ? `<a href="${esc(patrocinio.url)}" target="_blank" rel="sponsored noopener">${esc(patrocinio.nombre)}</a>` : esc(patrocinio.nombre);
  return `<span class="eti-patro eti-patro--curso">Patrocinado por ${nombre}</span>`;
}

export function plantilla({ titulo, descripcion, ruta, cuerpo, jsonLd = [], noindex = false, config, migas = [] }) {
  const url = `https://${config.dominio}${ruta}`;
  const ld = [
    ...jsonLd,
    migas.length ? { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: config.nombre, item: `https://${config.dominio}/` }, ...migas.map((m, i) => ({ '@type': 'ListItem', position: i + 2, name: m.nombre, item: `https://${config.dominio}${m.ruta}` }))] } : null
  ].filter(Boolean);
  return `<!doctype html>
<html lang="es-GT">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(titulo)} — ${esc(config.nombre)}</title>
  <meta name="description" content="${esc(descripcion)}">
  ${noindex ? '<meta name="robots" content="noindex">' : ''}
  <link rel="canonical" href="${esc(url)}">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="${esc(config.nombre)}">
  <meta property="og:title" content="${esc(titulo)}">
  <meta property="og:description" content="${esc(descripcion)}">
  <meta property="og:image" content="https://${esc(config.dominio)}/og-image.png">
  <meta property="og:url" content="${esc(url)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#0c0f0e" media="(prefers-color-scheme: dark)">
  <link rel="manifest" href="/manifest.webmanifest">
  <link rel="icon" type="image/svg+xml" href="/icon.svg">
  <link rel="apple-touch-icon" href="/icons/icon-192.png">
  <link rel="stylesheet" href="/styles.css">
  ${ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n  ')}
</head>
<body>
<a class="saltar" href="#contenido">Ir al contenido</a>
<div id="app">
  <header class="cabecera">
    <a class="marca" href="/" aria-label="${esc(config.nombre)}, inicio">
      ${SIGNO}
      <span class="marca__nombre">${esc(config.nombre)}</span>
    </a>
  </header>
  <main class="pagina" id="contenido">
    ${migas.length ? `<nav class="migas" aria-label="Ruta"><a href="/">Inicio</a>${migas.map((m) => `<span aria-hidden="true">/</span><a href="${esc(m.ruta)}">${esc(m.nombre)}</a>`).join('')}</nav>` : ''}
    ${cuerpo}
    <div class="aviso-legal">Información educativa, no asesoría financiera. Cada dato muestra su fuente y fecha. <a href="/aviso-legal">Aviso legal</a>.</div>
    <p class="mt-md"><a class="btn-enlace" href="/">Abrir la app</a></p>
  </main>
  <nav class="pie" aria-label="Páginas de la app">
    <a href="/acerca">Acerca de</a>
    <a href="/novedades">Novedades</a>
    <a href="/privacidad">Privacidad</a>
    <a href="/aviso-legal">Aviso legal</a>
    <a href="/contacto">Contacto</a>
    <a href="/anunciate">Anúnciate</a>
  </nav>
  <nav class="nav-inferior" aria-label="Navegación principal">
    <a class="nav-btn" href="/#hoy"><svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>Hoy</a>
    <a class="nav-btn" href="/#noticias"><svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8V6Z"/></svg>Noticias</a>
    <a class="nav-btn" href="/#fechas"><svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>Fechas</a>
    <a class="nav-btn" href="/#invertir"><svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M22 7 13.5 15.5 8.5 10.5 2 17"/><path d="M16 7h6v6"/></svg>Dinero</a>
    <a class="nav-btn" href="/#aprende"><svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>Aprende</a>
  </nav>
</div>
${config.analytics ? `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "${esc(config.analytics)}"}'></script>` : ''}
</body>
</html>`;
}

export const INDICADORES_SEO = {
  'tipo-cambio': { ruta: '/tipo-cambio-hoy', titulo: 'Tipo de cambio del dólar hoy en Guatemala' },
  'tasa-lider': { ruta: '/tasa-lider-guatemala', titulo: 'Tasa líder de política monetaria en Guatemala' },
  inflacion: { ruta: '/inflacion-guatemala', titulo: 'Inflación en Guatemala hoy' },
  remesas: { ruta: '/remesas-guatemala', titulo: 'Remesas familiares en Guatemala' },
  combustibles: { ruta: '/precio-gasolina-guatemala', titulo: 'Precio de la gasolina y el diésel en Guatemala' },
  'canasta-basica': { ruta: '/canasta-basica-guatemala', titulo: 'Canasta básica alimentaria en Guatemala' }
};

function fuenteHtml(ind) {
  return `<p class="sello-linea">${sello(ind.fuente, fechaCorta(ind.fecha), ind.url)}${ind.viejo ? `<span class="meta">Dato de ${esc(ind.etiqueta.replace('dato de ', ''))}; aún no hay uno más reciente</span>` : ''}</p>`;
}

export function paginaTipoCambio(tc, config) {
  const seo = INDICADORES_SEO['tipo-cambio'];
  const hoy = tc?.disponible;
  const cuerpo = hoy
    ? `<h1>${esc(seo.titulo)}</h1>
<p class="lede">Hoy, ${fechaCorta(tc.fecha)}, el tipo de cambio de referencia del Banco de Guatemala es <strong>${q(tc.valor, 4)} por dólar</strong>${tc.ayer ? ` (${esc(textoCambio(tc))}, cuando estaba en ${q(tc.ayer.valor, 4)})` : ''}.</p>
<div class="tarjeta tarjeta--tc mt-md"><p class="etiqueta">Un dólar vale</p><div class="tc__valor">Q${tc.valor.toFixed(2)}</div><div class="sello-linea">${sello('Banco de Guatemala', fechaCorta(tc.fecha), 'https://www.banguat.gob.gt')}</div></div>
<h2>¿Qué significa?</h2>
<p>Es el precio de referencia al que se cambia un dólar por quetzales. Lo publica cada día el Banco de Guatemala. Los bancos y las remesadoras usan su propia tasa de compra y venta, que suele ser un poco distinta. $100 de remesa equivalen hoy a unos ${q(100 * tc.valor)}.</p>
<h2>Últimos 7 días</h2>
<table class="tabla"><thead><tr><th>Fecha</th><th>Q por dólar</th></tr></thead><tbody>${(tc.series?.['7d'] ?? []).slice().reverse().map((d) => `<tr><td>${fechaCorta(d.fecha)}</td><td>${d.valor.toFixed(4)}</td></tr>`).join('')}</tbody></table>
<p class="sello-linea">${sello('Banco de Guatemala', fechaCorta(tc.fecha), 'https://www.banguat.gob.gt')}<span class="meta">Dato de referencia; el oficial se consulta en <a href="https://www.banguat.gob.gt" target="_blank" rel="noopener">banguat.gob.gt</a></span></p>
<p class="mt-md"><a href="/#hoy" class="btn-enlace">Ver la gráfica de 1 año y el convertidor en la app</a></p>`
    : `<h1>${esc(seo.titulo)}</h1><p>El dato de hoy no está disponible en este momento. Consúltalo en <a href="https://www.banguat.gob.gt" target="_blank" rel="noopener">banguat.gob.gt</a>.</p>`;
  const jsonLd = hoy ? [{
    '@context': 'https://schema.org', '@type': 'ExchangeRateSpecification', currency: 'USD',
    currentExchangeRate: { '@type': 'UnitPriceSpecification', price: tc.valor, priceCurrency: 'GTQ' },
    name: 'Tipo de cambio de referencia USD/GTQ', validFrom: tc.fecha, provider: { '@type': 'Organization', name: 'Banco de Guatemala', url: 'https://www.banguat.gob.gt' }
  }] : [];
  return plantilla({ titulo: seo.titulo, descripcion: hoy ? `Tipo de cambio de referencia del Banguat: ${q(tc.valor, 4)} por dólar (${fechaCorta(tc.fecha)}). Historial, gráfica y convertidor.` : 'Tipo de cambio del dólar en Guatemala según el Banco de Guatemala.', ruta: seo.ruta, cuerpo, jsonLd, config, migas: [{ nombre: 'Tipo de cambio', ruta: seo.ruta }] });
}

const VALOR_IND = {
  'tasa-lider': (i) => `${i.valor.toFixed(2)}%`,
  inflacion: (i) => `${i.valor.toFixed(2)}%`,
  remesas: (i) => `US$${i.valor.toLocaleString('en-US')} millones`,
  combustibles: (i) => `${q(i.regular)} el galón de regular`,
  'canasta-basica': (i) => `${q(i.urbana)} por persona al mes`
};

const DETALLE_IND = {
  'tasa-lider': (i) => `<p>La Junta Monetaria fija esta tasa varias veces al año. Sirve de guía para lo que cobran los bancos por prestar y lo que pagan por los depósitos. Cuando sube, el crédito se encarece; cuando baja, pasa lo contrario.</p>`,
  inflacion: (i) => `<p>En los últimos 12 meses los precios subieron <strong>${i.valor.toFixed(2)}%</strong>. En lo que va del año, ${i.acumulada.toFixed(2)}%; en el último mes, ${i.mensual.toFixed(2)}%. La meta del Banco de Guatemala es 4% (entre 3% y 5%). Q1,000 guardados sin interés durante un año con esta inflación compran lo que hoy compran ${q(1000 / (1 + i.valor / 100))}.</p>`,
  remesas: (i) => `<p>En ${esc(i.periodo.toLowerCase())} entraron <strong>US$${i.valor.toLocaleString('en-US')} millones</strong>. Acumulado del año: US$${i.acumuladoAnio.toLocaleString('en-US')} millones, ${((i.acumuladoAnio / i.acumuladoAnioAnterior - 1) * 100).toFixed(1)}% más que en el mismo período del año anterior (US$${i.acumuladoAnioAnterior.toLocaleString('en-US')} millones). Todo el año pasado sumó US$${i.totalAnioAnterior.toLocaleString('en-US')} millones.</p>`,
  combustibles: (i) => `<table class="tabla"><thead><tr><th>Combustible</th><th>Q por galón</th></tr></thead><tbody><tr><td>Gasolina superior</td><td>${i.superior.toFixed(2)}</td></tr><tr><td>Gasolina regular</td><td>${i.regular.toFixed(2)}</td></tr><tr><td>Diésel</td><td>${i.diesel.toFixed(2)}</td></tr></tbody></table><p>Son precios de referencia para autoservicio en el área metropolitana. Cada gasolinera fija su precio. Un tanque de 10 galones de regular cuesta ${q(10 * i.regular)}.</p>`,
  'canasta-basica': (i) => `<p>Costo mínimo de la alimentación de una persona durante un mes: <strong>${q(i.urbana)}</strong> en el área urbana y ${q(i.rural)} en la rural. Una familia urbana de 4 necesita ${q(4 * i.urbana)} al mes solo en comida.</p>`
};

export function paginaIndicador(clave, ind, config) {
  const seo = INDICADORES_SEO[clave];
  const cuerpo = `<h1>${esc(seo.titulo)}</h1>
<p class="lede">${esc(ind.nombre)}: <strong>${VALOR_IND[clave](ind)}</strong> (${esc(ind.periodo)}).</p>
${DETALLE_IND[clave](ind)}
<h2>¿Qué significa esto?</h2>
<p>${esc(ind.significado)}</p>
${fuenteHtml(ind)}
<p class="mt-md"><a href="/#hoy" class="btn-enlace">Ver todos los indicadores de hoy en la app</a></p>`;
  return plantilla({ titulo: seo.titulo, descripcion: `${ind.nombre} en Guatemala: ${VALOR_IND[clave](ind)} (${ind.periodo}). Qué significa para tu bolsillo, con fuente y fecha.`, ruta: seo.ruta, cuerpo, config, migas: [{ nombre: ind.nombre, ruta: seo.ruta }] });
}

export const FECHAS_SEO = {
  bancos: { ruta: '/bancos-abiertos-hoy', nombre: 'Bancos', titulo: 'Bancos abiertos hoy en Guatemala: cierres y horarios especiales' },
  asuetos: { ruta: '/asuetos-guatemala', nombre: 'Asuetos', titulo: 'Asuetos en Guatemala' },
  pagos: { ruta: '/fechas-de-pago-guatemala', nombre: 'Fechas de pago', titulo: 'Fechas de pago en Guatemala: aguinaldo, Bono 14 e impuestos' },
  salario: { ruta: '/salario-minimo-guatemala', nombre: 'Salario mínimo', titulo: 'Salario mínimo en Guatemala' }
};

// Las mismas piezas de la pestaña Fechas, cada una en su página para quien llega desde Google
export function paginaFechas(clave, cal, config) {
  const seo = FECHAS_SEO[clave];
  const hoy = cal.semana[0];
  const anio = clave === 'asuetos' ? ` ${cal.asuetos.anio}` : clave === 'salario' ? ` ${cal.salario.anio}` : '';
  const titulo = seo.titulo + anio;
  const texto = {
    bancos: [`Hoy, ${fechaDia(hoy.fecha)}: ${hoy.titulo.toLowerCase()}. ${hoy.detalle}`, `<h2>Próximos 7 días</h2>${bancosHtml(cal)}${especialesHtml(cal)}`],
    asuetos: ['Los días de descanso con goce de salario que vienen, con los que se corren a lunes.', mesesHtml(cal) + `<h2>Lista de asuetos</h2>${asuetosHtml(cal)}`],
    pagos: ['Hasta cuándo te pueden pagar tus prestaciones, cuándo vencen los impuestos más comunes y cuándo empiezan las clases.', `${pagosHtml(cal)}<h2>Clases</h2>${clasesHtml(cal)}`],
    salario: [`Lo mínimo que se paga al mes en ${cal.salario.anio}, por actividad y lugar de trabajo.`, salarioHtml(cal) + `<p class="mt-md"><a class="btn-secundario" href="https://wa.me/?text=${encodeURIComponent(`Salario mínimo ${cal.salario.anio} en Guatemala. Revisa si te lo pagan:\nhttps://${config.dominio}/salario`)}" target="_blank" rel="noopener">Enviar por WhatsApp</a></p><script type="module" src="/salario.js"></script>`]
  }[clave];
  const otras = Object.entries(FECHAS_SEO).filter(([k]) => k !== clave).map(([, o]) => `<li><a href="${o.ruta}">${esc(o.titulo)}</a></li>`).join('');
  const cuerpo = `<h1>${esc(titulo)}</h1>
<p class="lede mb-md">${esc(texto[0])}</p>
${{ asuetos: portadaFoto('alfombra'), pagos: portadaFoto('sexta'), bancos: portadaFoto('ciudad'), salario: portadaFoto('cafe') }[clave]}
${texto[1]}
<h2>También te puede servir</h2>
<ul>${otras}</ul>`;
  return plantilla({ titulo, descripcion: `${texto[0]} Con fuente y fecha de cada dato.`, ruta: seo.ruta, cuerpo, config, migas: [{ nombre: seo.nombre, ruta: seo.ruta }] });
}

export function paginaCursos(cursos, config) {
  const cuerpo = `<h1>Cursos gratis de finanzas personales en Guatemala</h1>
<p class="lede">Tres cursos cortos, de cinco lecciones cada uno, para ordenar tu dinero sin palabras complicadas. Escritos por ${esc(config.autor)}.</p>
${cursos.map((c) => `<div class="tarjeta mt-md"><h2><a href="/cursos/${esc(c.id)}">${esc(c.titulo)}</a></h2><p>${esc(c.descripcion)}</p><ol class="lista-compacta">${c.lecciones.map((l) => `<li><a href="/cursos/${esc(c.id)}/${esc(l.id)}">${esc(l.titulo)}</a> <span class="meta">· ${l.duracion} min</span></li>`).join('')}</ol></div>`).join('')}
<p class="mt-md"><a href="/#aprende" class="btn-enlace">Hacer los cursos en la app (guarda tu avance)</a></p>`;
  const jsonLd = [{ '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: cursos.map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: `https://${config.dominio}/cursos/${c.id}`, name: c.titulo })) }];
  return plantilla({ titulo: 'Cursos gratis de finanzas personales', descripcion: 'Tu primer presupuesto, Sal de deudas y Empieza a invertir con poco: tres cursos gratuitos y cortos para guatemaltecos.', ruta: '/cursos', cuerpo, jsonLd, config, migas: [{ nombre: 'Cursos', ruta: '/cursos' }] });
}

function cursoLd(c, config) {
  return { '@context': 'https://schema.org', '@type': 'Course', name: c.titulo, description: c.descripcion, url: `https://${config.dominio}/cursos/${c.id}`, inLanguage: 'es', isAccessibleForFree: true, provider: { '@type': 'Organization', name: config.nombre, url: `https://${config.dominio}/` }, author: { '@type': 'Person', name: config.autor }, hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: `PT${c.lecciones.reduce((s, l) => s + l.duracion, 0)}M` } };
}

export function paginaCurso(c, config) {
  const cuerpo = `<h1>${esc(c.titulo)}</h1>
<p class="lede">${esc(c.descripcion)}</p>
<p class="texto-2">${c.lecciones.length} lecciones · ${c.lecciones.reduce((s, l) => s + l.duracion, 0)} minutos en total · Gratis · Por ${esc(config.autor)}</p>
<ol class="lecciones-lista">${c.lecciones.map((l) => `<li><a href="/cursos/${esc(c.id)}/${esc(l.id)}"><strong>${esc(l.titulo)}</strong></a><br><span class="texto-2">${l.duracion} min · ${esc(l.texto.split('\n')[0].slice(0, 140))}…</span></li>`).join('')}</ol>
<p class="mt-md"><a href="/#aprende" class="btn-enlace">Empezar en la app (guarda tu avance y tiene repaso)</a></p>`;
  return plantilla({ titulo: `${c.titulo} — curso gratis`, descripcion: c.descripcion, ruta: `/cursos/${c.id}`, cuerpo, jsonLd: [cursoLd(c, config)], config, migas: [{ nombre: 'Cursos', ruta: '/cursos' }, { nombre: c.titulo, ruta: `/cursos/${c.id}` }] });
}

export function paginaLeccion(c, l, config) {
  const idx = c.lecciones.indexOf(l);
  const ant = c.lecciones[idx - 1], sig = c.lecciones[idx + 1];
  const cuerpo = `<p class="meta">${esc(c.titulo)} · Lección ${esc(l.id)} de ${c.lecciones.length} · ${l.duracion} min</p>
<h1>${esc(l.titulo)}</h1>
<article class="leccion">${renderTexto(l.texto)}</article>
<h2>Repaso</h2>
<p>Esta lección termina con ${l.preguntas.length} preguntas de repaso. Respóndelas en la app para guardar tu avance.</p>
<p><a href="/#aprende" class="btn-enlace">Hacer el repaso en la app</a></p>
<nav class="leccion-nav mt-lg" aria-label="Lecciones">${ant ? `<a href="/cursos/${esc(c.id)}/${esc(ant.id)}">Anterior: ${esc(ant.titulo)}</a>` : '<span></span>'}${sig ? `<a href="/cursos/${esc(c.id)}/${esc(sig.id)}">Siguiente: ${esc(sig.titulo)}</a>` : `<a href="/cursos/${esc(c.id)}">Volver al curso</a>`}</nav>`;
  const jsonLd = [{ '@context': 'https://schema.org', '@type': 'Article', headline: l.titulo, isPartOf: { '@type': 'Course', name: c.titulo }, author: { '@type': 'Person', name: config.autor }, publisher: { '@type': 'Organization', name: config.nombre }, inLanguage: 'es', isAccessibleForFree: true, url: `https://${config.dominio}/cursos/${c.id}/${l.id}` }];
  return plantilla({ titulo: `${l.titulo} — ${c.titulo}`, descripcion: l.texto.split('\n')[0].slice(0, 155), ruta: `/cursos/${c.id}/${l.id}`, cuerpo, jsonLd, config, migas: [{ nombre: 'Cursos', ruta: '/cursos' }, { nombre: c.titulo, ruta: `/cursos/${c.id}` }, { nombre: `Lección ${l.id}`, ruta: `/cursos/${c.id}/${l.id}` }] });
}

export function paginaInvertir(inv, config) {
  const filas = inv.tasasPlazoFijo.filas.slice().sort((a, b) => (b.tasa ?? -1) - (a.tasa ?? -1));
  const cuerpo = `<h1>Tasas de plazo fijo en Guatemala: bancos y cooperativas</h1>
<p class="lede">${esc(inv.tasasPlazoFijo.nota)}</p>
<table class="tabla"><thead><tr><th>Entidad</th><th>Producto</th><th>Tasa anual</th><th>Fecha y fuente</th></tr></thead><tbody>${filas.map((f) => `<tr><td><strong>${esc(f.entidad)}</strong></td><td>${esc(f.producto)}${f.monto && f.monto !== '—' ? `<br><span class="texto-2">${esc(f.monto)}</span>` : ''}</td><td>${f.tasa === null ? '<span class="texto-2">Consultar con la entidad</span>' : `<strong>${f.tasa.toFixed(2)}%</strong> <span class="meta">${esc(f.tipoTasa)}</span>`}</td><td>${sello(String(f.fuente).includes('.') ? f.fuente : String(f.url).replace(/^https?:\/\/(www\.)?/, '').split('/')[0], fechaCorta(f.fecha), f.url)}${f.afiliado ? '<br>' + enlaceAfiliado(f.afiliado) : ''}</td></tr>`).join('')}</tbody></table>
<p class="texto-2 mt-md">${esc(inv.avisoIsr)}</p>
<h2>Bonos del Tesoro para personas</h2>
<p>Desde ${q(inv.bonos.minimo, 0)} y hasta ${q(inv.bonos.maximoAnual, 0)} al año: ${inv.bonos.plazos.map((p) => `${p.anios} ${p.anios === 1 ? 'año' : 'años'} al ${p.tasa}%`).join(', ')}; intereses ${esc(inv.bonos.pagoIntereses)}, ${esc(inv.bonos.impuestos)}.</p><p class="sello-linea">${sello(inv.bonos.fuente, fechaCorta(inv.bonos.fecha), inv.bonos.url)}</p>
<h2>Las opciones, explicadas</h2>
${inv.tipos.map((t) => `<h3>${esc(t.nombre)}</h3><p>${esc(t.queEs)} <span class="texto-2">Riesgo ${esc(t.riesgo)} · ${esc(t.liquidez.toLowerCase())} · supervisa: ${esc(t.supervisa)}.</span></p>`).join('')}
<p class="mt-md"><a href="/#invertir" class="btn-enlace">Comparar, usar las calculadoras y ver cómo evitar estafas en la app</a></p>`;
  return plantilla({ titulo: 'Tasas de plazo fijo y opciones para invertir en Guatemala', descripcion: 'Comparación de tasas de depósito a plazo de bancos y cooperativas de Guatemala con fecha y fuente, Bonos del Tesoro para personas y las opciones explicadas sin jerga.', ruta: '/invertir-en-guatemala', cuerpo, config, migas: [{ nombre: 'Invertir', ruta: '/invertir-en-guatemala' }] });
}

// Página para Google: cuánto cobran los bancos por prestar
export function paginaPrestamos(p, config) {
  const t = prestamosHtml(p);
  const f = (id) => p.promedios.filas.find((x) => x.id === id).tasa.toFixed(1);
  const cuerpo = `<h1>Tasas de interés de préstamos en Guatemala</h1>
<p class="lede">En ${esc(p.promedios.periodo.toLowerCase())}, los bancos cobraron en promedio ${f('tarjeta')}% al año en tarjeta de crédito, ${f('consumo')}% en préstamos personales y ${f('vivienda')}% para casa.</p>
${t.promedios}
<h2>Préstamos para casa, banco por banco</h2>${t.vivienda}
<h2>Tarjeta de crédito clásica: tasa por mes</h2>${t.tarjetas}
<h2>Antes de firmar, pregunta esto</h2>${t.antes}
<h2>Tus derechos con la tarjeta</h2>${t.derechos}
<p class="texto-2 mt-md">Es información para comparar, no asesoría financiera. Confirma las condiciones con el banco antes de firmar.</p>
<p class="mt-md"><a href="/#prestamos" class="btn-enlace">Calcular mi cuota en la app</a></p>`;
  return plantilla({ titulo: 'Tasas de préstamos y tarjetas de crédito en Guatemala', descripcion: `Cuánto cobran los bancos de Guatemala por préstamos personales, tarjetas de crédito y casa, con fuente y fecha, y qué preguntar antes de firmar.`, ruta: '/prestamos-en-guatemala', cuerpo, config, migas: [{ nombre: 'Préstamos', ruta: '/prestamos-en-guatemala' }] });
}

export function paginaNovedades(novedades, config) {
  const cuerpo = `<h1>Novedades</h1>
<p class="lede">Lo que hemos agregado a ${esc(config.nombre)}, de lo más reciente a lo más antiguo.</p>
${novedades.slice().reverse().map((n) => `<div class="tarjeta mt-md"><p class="meta">${fechaCorta(n.fecha)}</p><h2>${esc(n.titulo)}</h2><ul class="lista-compacta">${n.cambios.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></div>`).join('')}`;
  return plantilla({ titulo: 'Novedades', descripcion: `Historial de lo que se ha agregado a ${config.nombre}.`, ruta: '/novedades', cuerpo, config, migas: [{ nombre: 'Novedades', ruta: '/novedades' }] });
}

export function paginaCreditos(config) {
  const cuerpo = `<h1>Créditos de las fotos</h1>
<p class="lede">Las fotos vienen de Unsplash y se usan con su licencia libre. En las noticias son ilustrativas: muestran el tema, no el hecho.</p>
<div class="filas mt-md">${Object.entries(FOTOS).map(([id, f]) => `<div class="fila con-foto"><div><div class="fila__nombre">${esc(f.alt)}</div><p class="fila__detalle">${f.lugar ? esc(f.lugar) + '. ' : ''}<a href="https://unsplash.com/photos/${f.pagina}" target="_blank" rel="noopener">${esc(f.autor)}</a></p></div>${miniatura(id)}</div>`).join('')}</div>`;
  return plantilla({ titulo: 'Créditos de las fotos', descripcion: `Quién tomó las fotos que ves en ${config.nombre}.`, ruta: '/creditos', cuerpo, config, migas: [{ nombre: 'Créditos', ruta: '/creditos' }] });
}

export function rutasSitemap(cursos) {
  const fijas = [
    { ruta: '/', prioridad: '1.0', freq: 'daily' },
    ...Object.values(INDICADORES_SEO).map((s) => ({ ruta: s.ruta, prioridad: '0.9', freq: 'daily' })),
    ...Object.values(FECHAS_SEO).map((s) => ({ ruta: s.ruta, prioridad: '0.9', freq: 'daily' })),
    { ruta: '/invertir-en-guatemala', prioridad: '0.8', freq: 'weekly' },
    { ruta: '/prestamos-en-guatemala', prioridad: '0.8', freq: 'monthly' },
    { ruta: '/cursos', prioridad: '0.8', freq: 'monthly' },
    { ruta: '/novedades', prioridad: '0.4', freq: 'monthly' },
    { ruta: '/creditos', prioridad: '0.2', freq: 'monthly' },
    { ruta: '/anunciate', prioridad: '0.5', freq: 'monthly' },
    { ruta: '/acerca', prioridad: '0.5', freq: 'monthly' },
    { ruta: '/contacto', prioridad: '0.4', freq: 'monthly' },
    { ruta: '/privacidad', prioridad: '0.3', freq: 'yearly' },
    { ruta: '/aviso-legal', prioridad: '0.3', freq: 'yearly' }
  ];
  for (const c of cursos) {
    fijas.push({ ruta: `/cursos/${c.id}`, prioridad: '0.7', freq: 'monthly' });
    for (const l of c.lecciones) fijas.push({ ruta: `/cursos/${c.id}/${l.id}`, prioridad: '0.6', freq: 'monthly' });
  }
  return fijas;
}

export function sitemapXml(rutas, dominio, hoy) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rutas.map((r) => `  <url><loc>https://${dominio}${r.ruta}</loc><lastmod>${hoy}</lastmod><changefreq>${r.freq}</changefreq><priority>${r.prioridad}</priority></url>`).join('\n')}\n</urlset>\n`;
}

function num(n) { return Number(n ?? 0).toLocaleString('en-US'); }

function bloqueMetricas(m) {
  const e = m.eventos ?? {};
  return `<div class="metricas">
<div class="metrica"><span class="metrica__n">${num(m.contenido.noticiasPorDia)}</span><span>noticias al día, con enlace a su fuente</span></div>
<div class="metrica"><span class="metrica__n">${num(m.contenido.indicadores)}</span><span>indicadores con fuente</span></div>
<div class="metrica"><span class="metrica__n">${num(m.contenido.lecciones)}</span><span>lecciones en ${num(m.contenido.cursos)} cursos</span></div>
<div class="metrica"><span class="metrica__n">${num(m.contenido.entidadesTasas)}</span><span>bancos y cooperativas comparados</span></div>
<div class="metrica"><span class="metrica__n">${num(e.instalacion)}</span><span>instalaciones en el celular</span></div>
<div class="metrica"><span class="metrica__n">${num(e.curso_iniciado)}</span><span>cursos empezados</span></div>
<div class="metrica"><span class="metrica__n">${num(e.curso_terminado)}</span><span>cursos terminados</span></div>
<div class="metrica"><span class="metrica__n">${num((e.compartir ?? 0) + (e.copiar_resumen ?? 0))}</span><span>veces compartido</span></div>
</div>
<p class="texto-2 mt-sm">Cifras reales medidas por la app desde el ${fechaCorta(m.desde)} (últimos 30 días para instalaciones, cursos y compartidos). Las visitas se miden con Cloudflare Web Analytics, sin cookies.</p>`;
}

export function paginaAnunciate(config, metricas) {
  const correo = config.anunciate?.correo || config.contacto;
  const cuerpo = `<h1>Anúnciate en ${esc(config.nombre)}</h1>
<p class="lede">${esc(config.nombre)} es la app gratuita para estar al día en Guatemala: noticias importantes resumidas, cierres de bancos, asuetos y fechas de pago, el dólar de hoy, los indicadores de la economía, comparación de opciones para invertir y cursos de finanzas personales. Todo desde el celular, en español de Guatemala.</p>
<h2>A quién llegas</h2>
<p>Personas que quieren saber qué pasa y cómo les afecta: quien revisa si abre el banco, quien recibe remesas, quien está pagando una tarjeta, quien busca dónde poner sus primeros Q5,000, quien quiere aprender a hacer un presupuesto. La app está hecha para usarse desde el celular, con pocos datos.</p>
<h2>Lo que mide la app</h2>
${bloqueMetricas(metricas)}
<h2>Formas de participar</h2>
<div class="tarjeta mt-md"><h3>1. Patrocinio del resumen diario</h3><p>Cada mañana se comparte en WhatsApp y redes un resumen con el dólar, 3 noticias y un dato del día. Tu marca aparece al final como <strong>"Te lo trae: [tu marca]"</strong>, en el texto y en la imagen del día.</p></div>
<div class="tarjeta mt-md"><h3>2. Patrocinio de un curso</h3><p>Tres cursos de cinco lecciones: «Tu primer presupuesto», «Sal de deudas» y «Empieza a invertir con poco». Tu marca aparece como <strong>"Patrocinado por [tu marca]"</strong> en la portada del curso y en cada lección.</p></div>
<div class="tarjeta mt-md"><h3>3. Enlace de afiliado en el comparador</h3><p>En la tabla de tasas de plazo fijo y ahorro, junto a tu entidad, un botón <strong>"Abrir cuenta"</strong> hacia tu página. Tu tasa sigue mostrándose con su fecha y fuente, igual que las demás.</p></div>
<div class="tarjeta mt-md"><h3>4. Bienestar financiero para empleados</h3><p>Los tres cursos, adaptados para tu empresa o cooperativa: sesión de arranque, acceso para tu equipo, seguimiento de avance y un cierre con preguntas. Ideal para bancos, remesadoras, aseguradoras, call centers y maquilas que quieren reducir el estrés financiero de su gente.</p></div>
<h2>Nuestras reglas (no son negociables)</h2>
<ul>
<li>Todo patrocinio y todo enlace de afiliado lleva una etiqueta visible: <strong>"Patrocinado"</strong> o <strong>"Enlace patrocinado"</strong>.</li>
<li>Los datos no cambian por un patrocinio: las tasas, fechas y fuentes se muestran igual para todas las entidades.</li>
<li>Nunca recomendamos una opción específica a la persona ni prometemos rendimientos.</li>
<li>No aceptamos pirámides, "inversiones" con ganancia garantizada, cripto especulativa ni prestamistas informales.</li>
</ul>
<h2>Precios</h2>
<p>${esc(config.anunciate?.preciosNota || 'Precios a convenir según alcance y duración.')} Pide el <a href="/media-kit">media kit en PDF</a>.</p>
<h2>Hablemos</h2>
<div class="tarjeta"><p>Escribe a <a href="mailto:${esc(correo)}"><strong>${esc(correo)}</strong></a>${config.anunciate?.whatsapp ? ` o por WhatsApp al <a href="https://wa.me/${esc(config.anunciate.whatsapp.replace(/\D/g, ''))}" target="_blank" rel="noopener">${esc(config.anunciate.whatsapp)}</a>` : ''}. Respondemos en pocos días.</p></div>`;
  return plantilla({ titulo: 'Anúnciate', descripcion: `Patrocinios y enlaces de afiliado en ${config.nombre}: resumen diario, cursos, comparador y bienestar financiero para empleados. Siempre etiquetados, con métricas reales.`, ruta: '/anunciate', cuerpo, config, migas: [{ nombre: 'Anúnciate', ruta: '/anunciate' }] });
}

export function paginaMediaKit(config, metricas) {
  const correo = config.anunciate?.correo || config.contacto;
  const e = metricas.eventos ?? {};
  const html = `<!doctype html>
<html lang="es-GT">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Media kit — ${esc(config.nombre)}</title>
  <meta name="robots" content="noindex, nofollow">
  <link rel="icon" type="image/svg+xml" href="/icon.svg">
  <link rel="stylesheet" href="/styles.css">
  <style>
    .mk { max-width: 720px; margin: 0 auto; padding: var(--s6) var(--s4) var(--s16); }
    .mk h1 { font-size: var(--t-pagina); }
    .mk h2 { font-size: var(--t-tarjeta); margin: var(--s6) 0 var(--s2); padding-bottom: var(--s1); border-bottom: 1px solid var(--linea-fuerte); }
    .mk p, .mk li { font-size: var(--t-2); }
    .mk__cab { display: flex; align-items: center; gap: var(--s3); margin-bottom: var(--s2); }
    .mk__cab svg { width: 48px; height: 48px; color: var(--acento); }
    .mk .metricas { grid-template-columns: repeat(4, 1fr); }
    .mk table { width: 100%; border-collapse: collapse; font-size: var(--t-2); }
    .mk th, .mk td { text-align: left; padding: var(--s2); border-bottom: 1px solid var(--linea); vertical-align: top; }
    .mk th { font-weight: 500; color: var(--texto-2); }
    .mk__pie { margin-top: var(--s6); color: var(--texto-2); }
    .mk .btn-principal { width: auto; margin: var(--s3) 0; }
    @media (max-width: 600px) { .mk .metricas { grid-template-columns: repeat(2, 1fr); } }
    @media print {
      @page { size: A4; margin: 14mm; }
      :root { --fondo: #fff; --superficie: #fff; --texto: #000; --texto-2: #333; }
      .mk { padding: 0; max-width: none; }
      .mk .btn-principal, .no-imprimir { display: none !important; }
      .tarjeta, .mk .metrica, table, h2 { break-inside: avoid; page-break-inside: avoid; }
      a { color: #000; text-decoration: none; }
    }
  </style>
</head>
<body>
<main class="mk">
  <div class="mk__cab">${SIGNO.replace('class="marca__signo" ', '')}<div><h1>${esc(config.nombre)} · Media kit</h1><div class="texto-2">${esc(config.tagline)} · ${esc(config.dominio)}</div></div></div>
  <button class="btn-principal" onclick="window.print()">Imprimir o guardar como PDF</button>
  <h2>Qué es</h2>
  <p>App web gratuita e instalable en el celular para estar al día en Guatemala: cierres de bancos, asuetos y fechas de pago, tipo de cambio del día (Banguat), ${num(metricas.contenido.indicadores)} indicadores con fuente y fecha, ${num(metricas.contenido.noticiasPorDia)} noticias resumidas al día, comparador de opciones para invertir (${num(metricas.contenido.entidadesTasas)} bancos y cooperativas) con calculadoras, y ${num(metricas.contenido.cursos)} cursos de finanzas personales (${num(metricas.contenido.lecciones)} lecciones). Todo en español de Guatemala, sin jerga. Autor: ${esc(config.autor)}.</p>
  <h2>Audiencia</h2>
  <p>Personas en Guatemala que quieren entender su dinero: receptores de remesas, quienes pagan tarjetas o préstamos, ahorradores que buscan dónde poner sus primeros quetzales, y gente que quiere aprender a presupuestar. Está hecha para celulares con datos móviles: la página principal pesa menos de 150 KB sin contar imágenes.</p>
  <h2>Cifras (medidas por la app, al ${fechaCorta(metricas.desde)})</h2>
  ${bloqueMetricas(metricas).replace(/<p class="texto-2 mt-sm">[\s\S]*<\/p>/, '')}
  <p>Instalaciones, cursos y compartidos son de los últimos 30 días. Visitas: Cloudflare Web Analytics (se adjunta captura a pedido).</p>
  <h2>Formatos</h2>
  <table><thead><tr><th>Formato</th><th>Dónde aparece</th><th>Etiqueta</th></tr></thead><tbody>
  <tr><td><strong>Patrocinio del resumen diario</strong></td><td>Texto de WhatsApp e imagen del día, cada mañana</td><td>"Te lo trae: [marca]"</td></tr>
  <tr><td><strong>Patrocinio de un curso</strong></td><td>Portada del curso y sus 5 lecciones</td><td>"Patrocinado por [marca]"</td></tr>
  <tr><td><strong>Enlace de afiliado</strong></td><td>Botón "Abrir cuenta" junto a tu tasa en el comparador</td><td>"Enlace patrocinado"</td></tr>
  <tr><td><strong>Bienestar financiero para empleados</strong></td><td>Cursos adaptados para tu empresa, con seguimiento</td><td>Programa cerrado</td></tr>
  </tbody></table>
  <h2>Reglas</h2>
  <ul><li>Todo patrocinio lleva etiqueta visible. Los datos (tasas, fechas, fuentes) no cambian por un patrocinio.</li><li>Nunca recomendamos una opción a la persona ni prometemos rendimientos.</li><li>No aceptamos pirámides, ganancias garantizadas, cripto especulativa ni prestamistas informales.</li></ul>
  <h2>Precios y contacto</h2>
  <p>${esc(config.anunciate?.preciosNota || 'Precios a convenir según alcance y duración.')} Escribe a <strong>${esc(correo)}</strong>${config.anunciate?.whatsapp ? ` o por WhatsApp al ${esc(config.anunciate.whatsapp)}` : ''}.</p>
  <p class="mk__pie">${esc(config.nombre)} · hoy.compoundclub.fyi · Información educativa, no asesoría financiera. Media kit generado el ${fechaCorta(metricas.desde)}.</p>
  <p class="no-imprimir"><a class="btn-enlace" href="/anunciate">Volver a Anúnciate</a></p>
</main>
</body>
</html>`;
  return html;
}
