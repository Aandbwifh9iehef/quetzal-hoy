// Genera el logo, los íconos de la app y la imagen para redes (og-image) con Chrome sin ventana.
// Uso: node scripts/iconos.mjs   (la portada usa los colores de DISENO.md; el ícono conserva el quetzal)
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const raiz = new URL('..', import.meta.url).pathname;
const config = JSON.parse(readFileSync(join(raiz, 'site.config.json'), 'utf8'));
const ACENTO = '#087f50';
const HONDO = '#06422f';
const PAPEL = '#f7f4ec';
const ROJO = '#c62d3a';
const ORO = '#e9a81b';

// La marca de Al cambio: una C de "cambio" con el pecho rojo del quetzal y la punta dorada de la pluma.
const signo = (color, transform) => `<g fill="none" stroke-linecap="round"${transform ? ` transform="${transform}"` : ''}><path d="M26.5 9.5A12 12 0 1 0 26.5 22.5" stroke="${color}" stroke-width="4.2"/><path d="M26.5 22.5c1.4 2.4 2.6 3.7 4 4.4" stroke="${ORO}" stroke-width="2.2"/><circle cx="16" cy="16" r="3.6" fill="${ROJO}" stroke="none"/></g>`;

const iconoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="${HONDO}"/>${signo(PAPEL, 'translate(4.5 4) scale(.75)')}</svg>\n`;
writeFileSync(join(raiz, 'public/icon.svg'), iconoSvg);

const tmp = mkdtempSync(join(tmpdir(), 'iconos-'));
const fuente = join(raiz, 'public/fonts/outfit-latin.woff2');
function render(nombre, ancho, alto, html) {
  const archivo = join(tmp, nombre.replace(/\//g, '-') + '.html');
  writeFileSync(archivo, `<!doctype html><html><head><meta charset="utf-8"><style>@font-face{font-family:Outfit;src:url('file://${fuente}') format('woff2');font-weight:400 600}html,body{margin:0;width:${ancho}px;height:${alto}px;overflow:hidden}</style></head><body>${html}</body></html>`);
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', `--window-size=${ancho},${alto}`, `--screenshot=${join(raiz, 'public', nombre)}`, 'file://' + archivo], { stdio: 'ignore' });
  console.log('public/' + nombre);
}

const cuadrado = (lado, escala) => `<svg width="${lado}" height="${lado}" viewBox="0 0 32 32"><rect width="32" height="32" fill="${HONDO}"/>${signo(PAPEL, `translate(${16 - 16 * escala + 0.6} ${16 - 16 * escala}) scale(${escala})`)}</svg>`;
render('icons/icon-192.png', 192, 192, cuadrado(192, 0.72));
render('icons/icon-512.png', 512, 512, cuadrado(512, 0.72));
render('icons/icon-512-maskable.png', 512, 512, cuadrado(512, 0.55));

const portada = (ancho, alto, cifra) => `
<div style="box-sizing:border-box;width:${ancho}px;height:${alto}px;background:#fff;color:#0c1210;padding:${alto * 0.12}px ${ancho * 0.075}px;font-family:Outfit;display:flex;flex-direction:column;justify-content:space-between">
  <div style="font-size:${cifra}px;font-weight:500;letter-spacing:-.045em;line-height:1">${config.nombre}</div>
  <div style="font-size:${cifra * 0.32}px;line-height:1.25;color:#56605b;max-width:22em">Si abre el banco, qué fecha viene, qué pasó hoy y a cómo está el dólar</div>
  <div style="display:flex;gap:${cifra * 0.12}px;align-items:center"><span style="font-size:${cifra * 0.24}px;font-weight:600;color:${ACENTO};margin-right:auto">${config.dominio}</span>${['#087f50', '#087f50', '#d5eee2', '#fde4e1', '#f3f5f4', '#f3f5f4', '#087f50'].map((c) => `<i style="width:${cifra * 0.32}px;height:${cifra * 0.32}px;border-radius:50%;background:${c}"></i>`).join('')}</div>
</div>`;
render('og-image.png', 1200, 630, portada(1200, 630, 150));

// Gráfico destacado de Google Play (1024×500)
const destacado = portada(1024, 500, 120);
const rutaDestacado = join(tmp, 'destacado.html');
writeFileSync(rutaDestacado, `<!doctype html><html><head><meta charset="utf-8"><style>@font-face{font-family:Outfit;src:url('file://${fuente}') format('woff2');font-weight:400 600}html,body{margin:0;width:1024px;height:500px;overflow:hidden}</style></head><body>${destacado}</body></html>`);
execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=1024,500', `--screenshot=${join(raiz, 'android/grafico-destacado.png')}`, 'file://' + rutaDestacado], { stdio: 'ignore' });
console.log('android/grafico-destacado.png');

rmSync(tmp, { recursive: true, force: true });
