import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const raiz = new URL('..', import.meta.url).pathname;
const publico = join(raiz, 'public');
const config = JSON.parse(readFileSync(join(raiz, 'site.config.json'), 'utf8'));

test('site.config.json tiene lo mínimo', () => {
  assert.equal(config.nombre, 'Al cambio');
  assert.match(config.contacto, /@/);
  assert.equal(config.autor, 'Leo Marín');
});

test('manifest es válido y apunta a íconos que existen', () => {
  const m = JSON.parse(readFileSync(join(publico, 'manifest.webmanifest'), 'utf8'));
  assert.equal(m.short_name, config.nombre);
  assert.equal(m.display, 'standalone');
  assert.equal(m.lang, 'es-GT');
  for (const icono of m.icons) {
    assert.ok(existsSync(join(publico, icono.src)), `falta ${icono.src}`);
  }
});

test('los PNG de íconos tienen el tamaño declarado', () => {
  const tam = (archivo) => {
    const b = readFileSync(join(publico, 'icons', archivo));
    return [b.readUInt32BE(16), b.readUInt32BE(20)];
  };
  assert.deepEqual(tam('icon-192.png'), [192, 192]);
  assert.deepEqual(tam('icon-512.png'), [512, 512]);
  assert.deepEqual(tam('icon-512-maskable.png'), [512, 512]);
});

test('todas las páginas HTML están en español y enlazan los estilos', () => {
  const paginas = readdirSync(publico).filter((f) => f.endsWith('.html'));
  assert.ok(paginas.length >= 7);
  for (const p of paginas) {
    const html = readFileSync(join(publico, p), 'utf8');
    assert.match(html, /<html lang="es-GT">/, `${p} sin lang es-GT`);
    assert.match(html, /\/styles\.css/, `${p} sin styles.css`);
    assert.match(html, /<meta name="viewport"/, `${p} sin viewport`);
  }
});

test('index tiene las 5 pestañas, el service worker y Open Graph', () => {
  const html = readFileSync(join(publico, 'index.html'), 'utf8');
  for (const t of ['Hoy', 'Noticias', 'Fechas', 'Invertir', 'Aprende']) {
    assert.match(html, new RegExp(`id="tab-${t.toLowerCase()}"`), `falta pestaña ${t}`);
  }
  assert.match(html, /<script type="module" src="\/app\.js">/);
  const app = readFileSync(join(publico, 'app.js'), 'utf8');
  assert.match(app, /serviceWorker\.register\('\/sw\.js'\)/);
  assert.match(html, /property="og:image" content="\/og-image\.png"/);
  assert.ok(existsSync(join(publico, 'og-image.png')));
});

test('la página principal descarga menos de 150 KB sin imágenes (comprimida, como viaja)', () => {
  const peso = ['index.html', 'styles.css', 'sw.js', 'manifest.webmanifest', 'app.js', 'render.js', 'pagos.js', 'fotos.js']
    .reduce((s, f) => s + gzipSync(readFileSync(join(publico, f))).length, readFileSync(join(publico, 'fonts/outfit-latin.woff2')).length);
  assert.ok(peso < 150 * 1024, `pesa ${peso} bytes`);
});

test('el cron de noticias de wrangler.jsonc es el mismo que reconoce el Worker', () => {
  const cron = /CRON_CADA_HORA = '([^']+)'/.exec(readFileSync(join(raiz, 'src/worker.js'), 'utf8'))[1];
  const crons = JSON.parse(/"crons": (\[[^\]]+\])/.exec(readFileSync(join(raiz, 'wrangler.jsonc'), 'utf8'))[1]);
  assert.ok(crons.includes(cron));
  assert.equal(crons.length, 3);
});

test('robots apunta al sitemap del dominio configurado', () => {
  const robots = readFileSync(join(publico, 'robots.txt'), 'utf8');
  assert.match(robots, new RegExp(`https://${config.dominio}/sitemap.xml`));
  assert.ok(!existsSync(join(publico, 'sitemap.xml')), 'el sitemap es dinámico (Worker), no estático');
});

test('app.js no repite nombres de funciones o variables (una tapaba a otra y rompía Aprende)', () => {
  const app = readFileSync(join(publico, 'app.js'), 'utf8');
  const nombres = [...app.matchAll(/^ {2}(?:function ([A-Za-z_$][\w$]*)\s*\(|var ([A-Za-z_$][\w$]*)\s*=)/gm)].map((m) => m[1] || m[2]);
  const multiples = [...app.matchAll(/^ {2}var ([^;]+);/gm)].flatMap((m) => m[1].split(/,\s*(?=[A-Za-z_$][\w$]*\s*=)/).slice(1).map((p) => p.split('=')[0].trim()));
  const todos = [...nombres, ...multiples];
  const repetidos = todos.filter((n, i) => todos.indexOf(n) !== i);
  assert.deepEqual(repetidos, [], `nombres repetidos: ${repetidos.join(', ')}`);
});

test('las pestañas no dependen de app.js y el código no se sirve viejo desde la caché', () => {
  const html = readFileSync(join(publico, 'index.html'), 'utf8');
  const inline = /<script>\s*\/\/ Pestañas[\s\S]*?<\/script>/.exec(html);
  assert.ok(inline, 'las pestañas van en un script dentro de index.html');
  for (const t of ['hoy', 'noticias', 'fechas', 'invertir', 'aprende']) assert.match(html, new RegExp(`id="nav-${t}"`));
  assert.ok(html.indexOf(inline[0]) < html.indexOf('src="/app.js"'), 'el script de pestañas va antes de app.js');
  const sw = readFileSync(join(publico, 'sw.js'), 'utf8');
  assert.match(sw, /\\\.\(js\|css\)\$/, 'js y css: red primero');
});
