// Hace los videos de un minuto (sin audio, 720 × 1280) cuadro por cuadro con Playwright y ffmpeg.
// Uso: node scripts/videos/hacer.cjs [id]   → public/videos/<id>.mp4, <id>.webp y data/videos.json
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('node:child_process');
const { readFileSync, writeFileSync, statSync } = require('node:fs');
const { join } = require('node:path');
const RAIZ = join(__dirname, '..', '..'), FPS = 24;
const b64 = (r) => readFileSync(join(RAIZ, r)).toString('base64');

function pagina(g, FOTOS) {
  const f = FOTOS[g.foto];
  let ini = 0;
  const escenas = g.escenas.map((e) => {
    let n = 0, num = 0;
    const li = e.lineas.map(([tipo, x]) => {
      const d = 0.15 + n++ * 0.45;
      if (tipo === 'b') {
        const max = Math.max(...x.map((y) => y[1]));
        return `<div class="b" data-d="${d}">${x.map(([a, v, txt], i) => `<div class="fila"><span>${a}</span><b>${txt}</b><i data-w="${(v / max) * 100}" data-d="${d + 0.2 + i * 0.25}"></i></div>`).join('')}</div>`;
      }
      return `<p class="${tipo}" data-d="${d}">${tipo === 's' ? `<em>${++num}</em>` : ''}${x}</p>`;
    }).join('');
    const html = `<section data-i="${ini}" data-f="${ini + e.dura}" class="${e.fin ? 'fin' : ''}">${e.num ? `<p class="num" data-d="0">${e.num}</p>` : ''}${li}</section>`;
    ini += e.dura;
    return html;
  }).join('');
  return { dura: ini, html: `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:O;src:url(data:font/woff2;base64,${b64('public/fonts/outfit-latin.woff2')});font-weight:400 600}
*{margin:0;box-sizing:border-box}body{width:720px;height:1280px;overflow:hidden;font-family:O;color:#fff;background:${f.velo}}
#foto{position:absolute;inset:0;background:url(data:image/webp;base64,${b64(`public/fotos/${g.foto}-v.webp`)}) center/cover}
#velo{position:absolute;inset:0;background:linear-gradient(color-mix(in srgb,${f.velo} 90%,#000),color-mix(in srgb,${f.velo} 76%,transparent) 60%,color-mix(in srgb,${f.velo} 12%,transparent))}
#marca{position:absolute;left:64px;top:72px;font-size:30px;font-weight:600}
#avance{position:absolute;left:64px;right:64px;bottom:72px;height:6px;border-radius:3px;background:rgb(255 255 255/.28)}#avance i{display:block;height:100%;border-radius:3px;background:#fff}
section{position:absolute;left:64px;right:64px;top:250px}
p{letter-spacing:-.01em}.g{font-size:76px;line-height:1.08;font-weight:500;letter-spacing:-.03em;margin-bottom:32px}.t{font-size:42px;line-height:1.32;margin-bottom:28px}
.c{font-size:104px;line-height:1.05;font-weight:500;letter-spacing:-.04em;margin:8px 0 32px}.p{font-size:34px;opacity:.9;margin-top:36px}
.num{font-size:150px;line-height:1;font-weight:500;letter-spacing:-.05em;margin-bottom:28px}
.s{font-size:46px;line-height:1.25;display:flex;gap:24px;align-items:center;margin-top:36px}.s em{flex:none;width:72px;height:72px;border-radius:50%;background:#fff;color:${f.velo};display:grid;place-items:center;font-style:normal;font-weight:500;font-size:38px}
.b{display:grid;gap:34px;margin-top:20px}.fila{display:grid;grid-template-columns:1fr auto;font-size:36px;gap:14px}.fila b{font-weight:500}.fila i{grid-column:1/-1;height:28px;border-radius:14px;background:#fff;display:block}
</style><div id="foto"></div><div id="velo"></div><p id="marca">Al cambio</p>${escenas}<div id="avance"><i></i></div><script>
const S=[...document.querySelectorAll('section')],T=${ini},ease=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),4);
window.pintar=t=>{foto.style.transform='scale('+(1.02+t/T*.07)+')';document.querySelector('#avance i').style.width=t/T*100+'%';
for(const s of S){const a=+s.dataset.i,f=+s.dataset.f,v=t>=a&&t<f;s.style.visibility=v?'visible':'hidden';if(!v)continue;const sale=f>=T-.01?1:Math.min(1,(f-t)/.25);s.style.opacity=sale;
for(const e of s.querySelectorAll('[data-d]')){const k=ease((t-a-+e.dataset.d)/.6);if(e.dataset.w)e.style.width=k*e.dataset.w+'%';else{e.style.opacity=k;e.style.transform='translateY('+(1-k)*24+'px)'}}}};
window.revisar=()=>S.map(s=>{s.style.visibility='visible';return s.getBoundingClientRect().bottom})</script>` };
}

(async () => {
  const { GUIONES } = await import(join(__dirname, 'guiones.js'));
  const { FOTOS } = await import(join(RAIZ, 'public/fotos.js'));
  const solo = process.argv[2];
  const nav = await chromium.launch();
  await Promise.all(GUIONES.filter((g) => !solo || g.id === solo).map(async (g) => {
    const p = await nav.newPage({ viewport: { width: 720, height: 1280 } });
    const { html, dura } = pagina(g, FOTOS);
    await p.setContent(html); await p.evaluate(() => document.fonts.ready);
    const bajo = Math.max(...(await p.evaluate(() => window.revisar())));
    if (bajo > 1180) throw new Error(`${g.id}: el texto se sale (${bajo})`);
    const salida = join(RAIZ, 'public/videos', g.id);
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '27', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', salida + '.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
    const total = Math.round(dura * FPS);
    for (let i = 0; i < total; i++) {
      await p.evaluate((t) => window.pintar(t), i / FPS);
      const jpg = await p.screenshot({ type: 'jpeg', quality: 92 });
      if (!ff.stdin.write(jpg)) await new Promise((r) => ff.stdin.once('drain', r));
    }
    ff.stdin.end();
    await new Promise((ok, mal) => ff.on('close', (c) => (c ? mal(new Error('ffmpeg ' + c)) : ok())));
    await p.evaluate(() => window.pintar(2.5));
    await p.screenshot({ path: `/tmp/${g.id}.png` });
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `/tmp/${g.id}.png`, '-vf', 'scale=360:-1', '-quality', '78', salida + '.webp']);
  }));
  await nav.close();
  const videos = GUIONES.map((g) => ({ id: g.id, titulo: g.titulo, texto: g.texto, fuente: g.fuente, segundos: Math.round(g.escenas.reduce((a, e) => a + e.dura, 0)), mb: Math.round(statSync(join(RAIZ, 'public/videos', g.id + '.mp4')).size / 1e5) / 10 }));
  writeFileSync(join(RAIZ, 'data/videos.json'), JSON.stringify({ nota: 'Lo escribe scripts/videos/hacer.cjs. Los textos y las cifras están en scripts/videos/guiones.js.', videos }, null, 2) + '\n');
  console.log(videos.map((v) => `${v.id}: ${v.segundos} s, ${v.mb} MB`).join('\n'));
})().catch((e) => { console.error(e); process.exit(1); });
