# Progreso — Quetzal Hoy

## Siguiente fase: ninguna pendiente. Lo que sigue es mantenimiento (ver "Rutina mensual").

| Fase | Nombre | Estado | Fecha |
|---|---|---|---|
| 1 | Esqueleto, diseño y publicación | Hecha | 3 nov 2026 |
| 2 | Tipo de cambio automático | Hecha | 3 nov 2026 |
| 3 | Indicadores y dato del día | Hecha | 3 nov 2026 |
| 4 | Noticias automáticas | Hecha | 3 nov 2026 |
| 5 | Invertir: comparador y calculadoras | Hecha | 3 nov 2026 |
| 6 | Aprende: cursos | Hecha | 3 nov 2026 |
| 7 | Resumen para WhatsApp | Hecha | 3 nov 2026 |
| 8 | SEO, analítica y pulido | Hecha | 3 nov 2026 |
| 9 | Listo para ganar dinero | Hecha | 3 nov 2026 |
| 10 | App en Google Play | Hecha (lista para que Raúl la suba) | 3 nov 2026 |
| U | Rediseño con Unslop | Hecha | 22 nov 2026 |
| 11 | Nombre nuevo y colores del quetzal | Hecha | 22 nov 2026 |
| 12 | Guatemala al día: bancos, fechas y noticias generales | Hecha | 30 dic 2026 |
| 13 | Más visual: diseño claro y redondo | Hecha | 30 dic 2026 |
| 14 | Más bonita y más útil: fotos como ambiente, frase del día, mis pagos y recordatorios | Hecha | 30 dic 2026 |
| 15 | Lo que hay que saber: préstamos y tasas, avisos del momento y videos cortos | Hecha | 30 dic 2026 |

## Publicación
- **La app está publicada:** https://hoy.compoundclub.fyi (también https://quetzal-hoy.academi-q1.workers.dev).
- Se despliega desde esta computadora con `npm run deploy` (wrangler ya está autorizado con la cuenta de
  Cloudflare). No está conectado a GitHub: un push a `main` **no** publica solo; Claude Code hace
  `npm run deploy` al terminar cada cambio. Si algún día Raúl quiere publicación automática por push,
  Cloudflare → Workers → quetzal-hoy → Settings → Build → conectar el repo.
- KV `quetzal-hoy-data` creado (ID en `wrangler.jsonc`). Crons activos: noticias 6:00 y tipo de cambio
  6:30 y 12:30 (hora Guatemala).

## Pendientes de Raúl
- **Google Play (fase 10):** 1) pwabuilder.com → pegar https://hoy.compoundclub.fyi
  → Package for stores → Android → Generate → Download. 2) Guardar `signing.keystore` y `signing-key-info.txt`
  fuera del repo (y una copia en la nube). 3) Copiar la huella de `assetlinks.json` a `site.config.json` →
  `android.sha256`. 4) Cuenta de desarrollador en play.google.com/console (US$25 una vez) → crear app →
  llenar con `android/declaraciones.md` y `android/ficha-play-store.md` → subir `app-release-bundle.aab`,
  capturas de `android/capturas/`, ícono y `android/grafico-destacado.png` → prueba cerrada con 12 testers
  14 días → producción. Guía completa en `android/README.md`.

## Rutina mensual (mantenimiento)
- **Calendario** (`data/calendario.json`): pedir "revisa el calendario". Agregar los cierres de bancos que
  publique la SIB (salen días antes de cada asueto; el calendario 2027 completo aún no existe), horarios
  especiales con su `desde`/`hasta`, y en diciembre los asuetos y pagos del año siguiente.
- Pedir a Claude Code: "revisa los indicadores" (tasa líder, inflación, combustibles, canasta: fuentes en
  `data/indicadores.json`) y "revisa las tasas de Invertir" (`data/inversiones.json`, tasas.gt y sitios).
- Revisar `/api/noticias/uso` (neuronas) y `/api/eventos` (uso de la app) de vez en cuando.
- `node scripts/enlaces.js https://hoy.compoundclub.fyi` para detectar enlaces rotos.
- **Google Search Console (fase 8):** 1) Entra a search.google.com/search-console con tu cuenta de Google.
  2) "Agregar propiedad" → tipo "Prefijo de URL" → escribe https://hoy.compoundclub.fyi → Continuar.
  3) Elige verificación "Proveedor de nombres de dominio" o "Etiqueta HTML"; si es etiqueta HTML, cópiame
  el código y lo pongo en la app. 4) Ya verificado: menú "Sitemaps" → escribe `sitemap.xml` → Enviar.
- **Cloudflare Web Analytics (fase 8):** 1) Cloudflare → Analytics & Logs → Web Analytics → "Add a site".
  2) Hostname: hoy.compoundclub.fyi → "Done". 3) Te mostrará un fragmento con `"token": "xxxx"`: copia solo
  el token. 4) En GitHub, `site.config.json` → `"analytics": ""` → pega el token entre las comillas → Commit.
  Desde ese momento se cuentan visitas sin cookies; los eventos (instalaciones, cursos, compartir) se cuentan
  aparte en `/api/eventos`.
- **Canal de WhatsApp (fase 7):** 1) En WhatsApp → Novedades → Canales → "+" → Crear canal. 2) Nombre:
  "Quetzal Hoy". Descripción sugerida: "Cada mañana, en 1 minuto: el dólar de hoy, 3 noticias
  económicas de Guatemala explicadas en sencillo y un dato para cuidar tu dinero. Gratis. Por Leo
  Marín. App: hoy.compoundclub.fyi". 3) Foto: usa `public/icons/icon-512.png`. 4) Cada mañana abre
  hoy.compoundclub.fyi/compartir, toca "Copiar texto" y pégalo en el canal; si quieres, descarga la
  imagen y súbela como estado. Comparte el enlace del canal en la app cuando lo tengas (dímelo y lo pongo).
- **Videos de los cursos (fase 6, no bloquea nada):** hay 15 guiones en `guiones/` (uno por lección,
  3–4 min, lenguaje hablado). Cuando grabes o produzcas un video, súbelo a YouTube como "no listado"
  y pega su ID en `site.config.json` → `videos`, con la clave `curso-leccion` (p. ej. `"deudas-1":
  "abc123XYZ_-"`). La lección lo mostrará arriba del texto. Mientras no haya video, se ve el texto completo.

## Decisiones
- 30 dic 2026 (fase 13): Raúl pidió "más visual que solo texto". Descartó los dibujos por tema ("muy
  genérica"), el huipil y tres temas ilustrados ("otro tipo de letra, ideas más limpias"). Eligió "Clara y
  redonda": fondo blanco, letra Outfit, un solo verde y los datos en grande. Ver `DISENO.md`.
- 30 dic 2026 (fase 14): las fotos en recuadros se veían "raras". Ahora son el ambiente: llenan la parte de
  arriba, se funden con la página y el fondo toma su color (`velo`, `claro` y `oscuro` en `fotos.js`). Se
  quitaron las de catálogo (calculadora, cuaderno, billetes) y quedan 29, casi todas de Guatemala.
- 30 dic 2026 (fase 14): la portada contesta "qué necesito saber hoy" con una frase (`fraseBancos`) y desde las
  18:00 habla de mañana. No dice "abierto hasta las X" porque el horario depende de cada agencia y no hay una
  fuente que cubra todos los bancos.
- 30 dic 2026 (fase 14): los pagos que anota la persona viven solo en su celular (`quetzal-hoy:pagos`). El
  recordatorio va a Google Calendar o a un archivo `.ics` que arma el Worker sin guardar nada
  (`/recordatorio.ics`), porque los avisos push piden cuentas y permisos.
- 30 dic 2026: fase 15 publicada desde la Mac de Raúl (versión `61b6457b`; la anterior era `b28d041f`).
- 30 dic 2026 (pulida, publicada, versión `0784e020`; la anterior era `61b6457b`): los videos de TikTok traen gente por el salario mínimo. `/salario` es la
  dirección corta; Hoy lo destaca hasta el 31 ene 2027 (`destacarHasta`); "¿Te pagan el mínimo?" compara y da el 1511
  de la IGT (AGN, jul 2025). Los montos 2026 son base más Q250 (Vesco, confirmados con Mindy). Dentro de TikTok,
  Facebook e Instagram no se ofrece instalar, y si no hay menú de compartir se abre WhatsApp.
- 30 dic 2026 (fase 15, revisión antes de publicar): el service worker copiaba la respuesta tarde y no guardaba
  nada, así que sin internet solo salía la página del día de instalación; arreglado (v30). Los pagos propios ya
  se ven aunque el calendario guardado sea de otro día (`calendarioAlDia`). Los montos aceptan "10,000", "12,5",
  "Q50" y "1 000" (`leerNumero`). "Atrás" regresa a Hoy en vez de salirse. Los avisos exigen una vía para
  "bloqueo", "cierre" y "desvío", e incluyen interrupciones de agua y luz.
- 30 dic 2026 (fase 14): el límite de 150 KB de la portada ahora se mide comprimido, como viaja (unos 79 KB).
- 30 dic 2026 (fase 13): el dólar se muestra a dos decimales, con la referencia exacta debajo. La gráfica
  abre en 1 mes y su escala mínima bajó de Q0.05 a Q0.02; el rango va escrito para no exagerar.
- 30 dic 2026: publicadas desde la Mac de Raúl la fase 12 (versión `ff47002d`) y la fase 13 (`a348d615`).
- 30 dic 2026 (fase 12): Raúl pidió que la app no fuera solo financiera. Lema nuevo: "Guatemala, al día".
  Pestaña Fechas con datos editoriales en `data/calendario.json`. Si un asueto cae entre semana y no hay
  aviso oficial para bancos, la app dice "Posible cierre", no "Cerrado".
- 30 dic 2026 (fase 12): noticias en cuatro secciones (avisos, guatemala, dinero, mundo), 6:00, 12:00 y
  18:00, con un solo cron para no gastar otro del plan gratis. Lo ya resumido no vuelve a gastar IA. El
  archivo viejo (guatemala y mundo) se sigue viendo.
- 30 dic 2026 (fase 12): "hoy" se calcula con la hora de Guatemala; antes era UTC y cambiaba a las 18:00.
- 30 dic 2026 (fase 12): Día del Ejército 2027 el lunes 28 de junio (se corre por ley); algunos medios
  ponen el 30. No se puso el fin de clases de colegios privados porque las fuentes no coinciden.
- 30 dic 2026 (fase 12): los RSS de DW general y BBC Mundo no se pudieron probar desde el entorno. Si uno
  falla, los demás siguen y el error queda en el log del cron.
- 3 nov 2026: nombre de trabajo "Quetzal Hoy", subdominio hoy.compoundclub.fyi. Se puede cambiar en site.config.json.
- 3 nov 2026: empezar como web instalable (PWA) en Cloudflare Workers; app de Play Store al final.
- 3 nov 2026 (fase 1): paleta verde quetzal (`#1B4332` primario, `#52B788` secundario, `#F4A261` acento),
  definida como variables CSS en `public/styles.css`. Logo propio: quetzal estilizado en SVG.
- 3 nov 2026 (fase 1): las rutas se sirven sin `.html` (`/acerca`, `/aviso-legal`…) porque Cloudflare
  Assets redirige `/x.html` → `/x`. Los enlaces internos, el sitemap y el service worker usan esa forma.
- 3 nov 2026 (fase 1): el binding KV queda comentado en `wrangler.jsonc` hasta la fase 2, para que el
  primer deploy no falle por un ID inexistente. `/api/tipo-cambio` responde `{disponible:false}` mientras tanto.
- 3 nov 2026 (fase 1): los PNG de íconos y la imagen Open Graph se generaron desde los SVG con canvas
  del navegador (no hay rasterizador en el entorno). Si se cambia el logo, regenerarlos.
- 3 nov 2026 (fase 1): Lighthouse no se pudo correr en el entorno; se verificó peso total de la
  portada (~23 KB con CSS, SW, manifest y logo) y ausencia de recursos externos, que es lo que
  determina el rendimiento móvil.
- 3 nov 2026 (fase 2): el método `TipoCambioDia` del Banguat devuelve una sola tasa ("referencia"),
  no compra/venta; la app muestra esa tasa de referencia. `TipoCambioRango` sí devuelve compra/venta
  (iguales entre sí); se usa `venta`.
- 3 nov 2026 (fase 2): el historial de 2 años se descargó una vez con `npm run historial` y vive en
  `data/tipo-cambio-historial.json` como semilla incluida en el Worker. El cron (12:30 y 18:30 UTC)
  agrega el dato del día al KV; el API fusiona semilla + KV. Si KV está vacío, consulta el dato de hoy en
  vivo con caché de 1 hora. Si el Banguat falla 3 veces seguidas, se conserva el último dato con su fecha.
- 3 nov 2026 (fase 2): wrangler no está autenticado en esta máquina, por eso el KV lo crea Raúl.
- 3 nov 2026 (fase 3): indicadores en `data/indicadores.json` con valores confirmados en fuentes oficiales
  el 3 nov 2026: tasa líder 3.50% (Banguat, 23 sep), inflación interanual 4.69% y acumulada 4.17% a
  septiembre (INE, publicado en la portada del Banguat), remesas sep 2026 US$2,240.8 M y acumulado
  US$20,015.7 M (tabla del Banguat), combustibles MEM al 2 nov (regular 30.69, superior 33.19, diésel
  41.69), canasta básica INE sep 2026 (urbana Q966.74, rural Q751.58 por persona).
- 3 nov 2026 (fase 3): solo las remesas se actualizan solas (`npm run indicadores` lee la tabla HTML del
  Banguat). Tasa líder, inflación, combustibles y canasta son manuales: el Banguat no tiene API, el INE
  bloquea robots y el MEM devuelve 403 a scripts. Pasados 45 días sin actualizar, la tarjeta muestra
  "dato de <mes>". Hay que revisarlos a mano una vez al mes (o pedirle a Claude Code que lo haga).
- 3 nov 2026 (fase 3): el "dato del día" son 19 plantillas con cálculos sobre los datos reales (sin IA),
  rotan por día del año. Usan como referencia el salario mínimo 2026 (AG 256-2025: Q4,002.28 + Q250) y la
  inflación diciembre/diciembre 2019–2025 del INE, ambos en `data/indicadores.json` → `referencias`.
- 3 nov 2026 (fase 3): la canasta básica enlaza a ine.gob.gt (portada) porque el INE no da enlaces
  estables a cada informe mensual.
- 3 nov 2026 (fase 4): fuentes RSS en `data/fuentes-noticias.json`: Prensa Libre (economía), República
  (economía), La Hora (general, filtrada por palabras clave), Banguat (comunicados), El País (economía) y
  DW (economía). BBC Mundo quedó fuera: su RSS de economía está congelado desde 2014. Soy502, AGN y
  Emisoras Unidas no tienen RSS que funcione.
- 3 nov 2026 (fase 4): cron de noticias a las 12:00 UTC (6:00 Guatemala). Elige 5 de Guatemala y 3 del
  mundo entre lo publicado en las últimas 48 h, con tope blando de 3 por medio (2 en Mundo). Archivo de
  30 días en KV (`noticias:AAAA-MM-DD`, índice en `noticias:indice`) y log de uso en `noticias:uso`
  (visible en `/api/noticias/uso`).
- 3 nov 2026 (fase 4): modelo de Workers AI `@cf/meta/llama-3.1-8b-instruct`; cada resumen usa solo
  titular + descripción del RSS. Validación automática: si el resumen trae una cifra que no está en el
  RSS, tiene más de 2 frases o el "¿Cómo te afecta?" más de 1, se descarta y se muestra solo el titular.
  Estimación: ~8 noticias × ~430 tokens ≈ 120 neuronas/día (límite gratis 10,000). Las neuronas se
  estiman a partir de los tokens con la tabla de precios de Cloudflare, porque la API no las devuelve.
- 3 nov 2026 (fase 4): en la computadora (`npm run dev`) se usa el entorno `local` de `wrangler.jsonc`,
  sin binding de IA, porque la IA obliga a iniciar sesión en Cloudflare. Por eso en local las noticias
  salen solo con titular; los resúmenes aparecerán al publicar. No se pudo probar la IA real desde aquí.
- 3 nov 2026 (fase 5): tasas de plazo fijo y ahorro en `data/inversiones.json`. Fuente principal:
  tasas.gt (comparador que lee los tarifarios PDF que cada banco publica por norma de la SIB; verificado el
  8 sep 2026), más la tabla oficial de Cooperativa Guadalupana (3 nov 2026) y G&T (31 ago 2026). La SIB y
  los sitios de varios bancos bloquean scripts (403), por eso no se citan sus PDF directamente. Banrural no
  publica su tasa de plazo fijo en línea y El Bienestar solo un máximo: quedan como "Consultar con la
  entidad". Las tasas se muestran antes del ISR del 10%.
- 3 nov 2026 (fase 5): Bonos del Tesoro para pequeños inversionistas (AG 26-2026): desde Q5,000, plazos
  1/2/3 años al 6.00/6.125/6.25%, intereses semestrales exentos, vía agentes de bolsa. Datos de la emisión
  de abril 2026 (Prensa Libre, 19 abr 2026); cada emisión puede cambiar.
- 3 nov 2026 (fase 5): las 4 calculadoras usan la misma lógica en `src/calculadoras.js` (probada) y en
  `public/app.js` (para no cargar módulos en el navegador). Plazo fijo con interés simple nominal, como lo
  calculan los bancos de Guatemala; ahorro y meta con capitalización mensual.
- 3 nov 2026 (fase 5): hay una prueba que falla si cualquier texto de Invertir contiene frases de
  recomendación personal ("te conviene", "la mejor opción", etc.).
- 3 nov 2026 (fase 5): revisar las tasas una vez al mes (o cuando Raúl lo pida); la fecha de cada tasa
  es visible en la app.
- 3 nov 2026 (fase 6): cursos en `data/cursos.json` (3 cursos × 5 lecciones, cada una con texto de
  1,500–2,300 caracteres, 3 preguntas de repaso con explicación y guion en `guiones/<curso>-<n>.md`).
  Contenido adaptado de las guías de Compound Club (`compoundclub-finance/src/guides-es.js`) a
  Guatemala: quetzales, Bono 14, IGSS, FOPA, cooperativas MICOOPE, Bonos del Tesoro, prestamistas.
  Los textos de la app usan "tú" (regla de CLAUDE.md); los guiones hablados usan "vos", como se habla
  en Guatemala, y lo indican al inicio.
- 3 nov 2026 (fase 6): el progreso se guarda en localStorage (`quetzal-hoy:progreso`) con try/catch;
  si falla, la app funciona igual y avisa "no se pudo guardar". Una lección cuenta como terminada al
  revisar las 3 preguntas (con cualquier número de aciertos). "Continuar donde te quedaste" elige el
  curso empezado con más avance.
- 3 nov 2026 (fase 6): `site.config.json` → `cursosPremium` (lista de IDs; vacía = todo gratis) y
  `videos` (IDs de YouTube por lección). El API `/api/cursos` aplica ambos.
- 3 nov 2026 (fase 6): la lógica de progreso vive en `src/progreso.js` (probada) y repetida en
  `public/app.js`, igual que las calculadoras, para no cargar módulos en el navegador.
- 3 nov 2026 (fase 7): el resumen (`/api/resumen`) y la imagen (`/api/imagen-dia.svg?formato=1080x1350|1080x1920`)
  se generan en el Worker desde los datos del día (tipo de cambio, 3 noticias —Guatemala primero—, dato
  del día). La imagen es SVG con fuentes del sistema; el PNG se genera en el navegador con canvas porque
  el Worker no puede rasterizar. El ancho de línea se estima a 0.6 em por carácter y se verificó con
  medición real en el navegador.
- 3 nov 2026 (fase 7): el texto de WhatsApp usa *negritas* de WhatsApp y cada enlace va en su propia
  línea para que WhatsApp lo detecte. Hay un fixture `tests/fixtures/resumen-whatsapp.txt` que fija el formato.
- 3 nov 2026 (fase 7): "Compartir" usa la Web Share API (celulares); en computadoras copia el texto
  al portapapeles. `/compartir` no está en el menú ni en el sitemap y lleva `noindex`.
- 3 nov 2026 (fase 7): el patrocinador sale de `site.config.json` → `patrocinador` y
  `patrocinadorUrl`; si está vacío no aparece la línea "Te lo trae".
- 3 nov 2026 (fase 8): las páginas indexables las genera el Worker con datos reales (no son archivos
  estáticos): /tipo-cambio-hoy, /tasa-lider-guatemala, /inflacion-guatemala, /remesas-guatemala,
  /precio-gasolina-guatemala, /canasta-basica-guatemala, /invertir-en-guatemala, /cursos, /cursos/<id>,
  /cursos/<id>/<n>, /novedades. Llevan canonical, Open Graph, migas y JSON-LD (ExchangeRateSpecification,
  Course, Article, BreadcrumbList). El sitemap es dinámico en /sitemap.xml (32 URLs); se borró el estático.
- 3 nov 2026 (fase 8): Web Analytics se activa solo si `site.config.json` → `analytics` tiene token. Los
  eventos simples (instalacion, curso_iniciado, curso_terminado, compartir, copiar_resumen, clic_afiliado)
  se cuentan por día en KV (`eventos:AAAA-MM-DD`) vía `POST /api/evento` y se leen en `/api/eventos`
  (últimos 30 días); servirán para la página Anúnciate de la fase 9.
- 3 nov 2026 (fase 8): Lighthouse móvil en local con Chrome: portada 96/100/100/100 (rendimiento,
  accesibilidad, buenas prácticas, SEO); /tipo-cambio-hoy, /cursos/deudas/1 e /invertir-en-guatemala
  100/95→100/100/100. Se corrigió el salto de diseño (CLS 0.87 → 0.11) reservando altura a las tarjetas
  que cargan datos, y accesibilidad (enlaces subrayados, contraste del botón Instalar, roles ARIA).
- 3 nov 2026 (fase 8): `node scripts/enlaces.js [url]` revisa todos los enlaces internos y externos
  (68 hoy, 0 rotos). MEM, Minfin y SIB devuelven 403 a robots: no están rotos. Las pestañas de la app
  se pueden abrir por enlace: /#noticias, /#invertir, /#aprende.
- 3 nov 2026 (fase 9): patrocinios y afiliados salen de `site.config.json`: `afiliados` (clave = nombre
  exacto de la entidad en `data/inversiones.json`) pone un botón "Abrir cuenta" con `rel="sponsored"` y la
  etiqueta visible "Enlace patrocinado" en la app y en /invertir-en-guatemala; `patrocinioCursos` (clave =
  id del curso) muestra "Patrocinado por X" en la tarjeta y la portada del curso; `patrocinador` ya salía
  en el resumen diario como "Te lo trae". Hay prueba de que cada enlace patrocinado lleva su etiqueta.
- 3 nov 2026 (fase 9): /anunciate (indexable) y /media-kit (noindex, imprimible con botón "Imprimir o
  guardar como PDF" y CSS de impresión A4) leen métricas reales de `/api/eventos` y del contenido. Los
  precios no se inventan: "a convenir" (`anunciate.preciosNota`); contacto `anunciate.correo` y
  `anunciate.whatsapp` (vacío = no se muestra).
- 3 nov 2026 (fase 9): flujo premium listo pero apagado (`premium.activo: false`, todo gratis). Al
  activarlo: precio, link de pago (Recurrente u otra pasarela) y códigos guardados como SHA-256 en
  `premium.codigosSha256`; la persona escribe el código en la app, el Worker lo verifica en
  `/api/premium/verificar` y el curso queda desbloqueado en ese celular. Pasos y comparación de pasarelas
  en `docs/pagos.md` (Recurrente 4.5% por cobro, sin mensualidad, deposita en 24 h hábiles; Stripe no
  opera en Guatemala). Probado en local activándolo temporalmente con un código de prueba y revertido.
- 3 nov 2026 (fase 9): la propuesta de cursos para empresas ("bienestar financiero para empleados") está
  en /anunciate y en el media kit; no hay página aparte.
- 3 nov 2026 (fase 10): no se generó el `.aab` aquí porque esta Mac no tiene JDK 17 ni Android SDK y la
  TWA debe apuntar a la web publicada (aún no lo está). La ruta recomendada para Raúl es PWABuilder (genera
  el paquete y la llave de firma desde la URL); Bubblewrap queda documentado con `android/twa-manifest.json`.
- 3 nov 2026 (fase 10): `/.well-known/assetlinks.json` lo sirve el Worker desde `site.config.json` →
  `android.paquete` (`fyi.compoundclub.hoy`) y `android.sha256` (lista; vacía = `[]`). Al pegar la huella
  de PWABuilder (y la de Play App Signing si difiere) la app abre a pantalla completa.
- 3 nov 2026 (fase 10): capturas en `android/capturas/` a 780×1560 (relación 2:1, el máximo que permite
  Play) tomadas de la app real; gráfico destacado 1024×500 generado con Chrome headless desde
  `android/grafico-destacado.svg`. Textos de la ficha dentro de los límites (título 28/30, corta 78/80).
- 3 nov 2026 (fase 10): en `android/declaraciones.md` la respuesta a "funciones financieras" es "otras
  funciones financieras (información y educación)"; no préstamos, ni pagos, ni inversión. Cambiar
  "compras dentro de la app" a Sí si se activa premium.
- 3 nov 2026 (publicación): Raúl autorizó wrangler (OAuth) en esta Mac; el KV se creó con el conector de
  Cloudflare de la sesión; el Worker se desplegó con `wrangler deploy` y el dominio se configuró desde
  `wrangler.jsonc` (`routes` con `custom_domain: true`). Primer deploy: 3 nov 2026.
- 3 nov 2026 (publicación): al probar el cron de noticias contra los servicios reales aparecieron dos
  fallos que en local no se veían: (1) el modelo `@cf/meta/llama-3.1-8b-instruct` fue retirado por
  Cloudflare el 30 may 2026 → ahora se usa `@cf/meta/llama-3.1-8b-instruct-fp8` (US$0.152/M entrada,
  US$0.287/M salida); (2) el handler `scheduled` dejaba el trabajo en `waitUntil`, que se cancela a los
  30 s → ahora lo espera con `await`, y las 8 llamadas a la IA van en paralelo. Resultado real del primer
  día: 7 resúmenes de 8 (1 descartado por largo), ~45 neuronas (límite gratis 10,000).
- 3 nov 2026 (diseño): rediseño visual a pedido de Raúl ("se ve muy genérica"): cabecera con degradado y
  franja tipo tejido (SVG inline, sin imágenes externas), marca "Quetzal *Hoy*", títulos con subrayado
  naranja, tarjeta del dólar como protagonista con degradado verde, íconos por indicador, dato del día con
  acento naranja, pastilla activa en la navegación, chips de medio en noticias, botones con degradado.
  Sin fuentes externas (regla de velocidad). Lighthouse móvil después del cambio: 94/100/100/100.
  Se descartó una animación de entrada de pestañas porque el panel de pruebas la congelaba.
- 3 nov 2026 (diseño): Raúl pidió "más imágenes" y que los titulares no estuvieran subrayados. Como las
  reglas prohíben imágenes de los medios y la app debe pesar poco, cada noticia lleva una "portada" propia:
  degradado de color según el tema detectado por palabras clave (combustibles, dólar, remesas, bancos,
  precios, empleo, impuestos, comercio, empresas, mercados, tecnología, vivienda, salud, mundo/Guatemala)
  con un ícono grande y la franja de tejido. Los cursos tienen cabecera ilustrada y el hero del dólar el
  quetzal como marca de agua. Titulares sin subrayado (solo los enlaces dentro de párrafos lo llevan).
- 22 nov 2026 (fase U): rediseño completo con la skill unslop de heydamir (CC BY 4.0, en
  `.claude/skills/unslop/`, crédito en README). Auditoría en `docs/unslop/auditoria.md` (nivel Fuerte),
  capturas antes y después en `docs/unslop/`. Reglas de diseño en `DISENO.md`.
- 22 nov 2026 (fase U): **Figtree reemplaza la tipografía del sistema.** Variable 400–600, solo
  caracteres latinos, 20 KB en woff2, autoalojada en `public/fonts/` (licencia OFL al lado), con
  `font-display: swap`, precargada en la portada y guardada por el service worker. Ningún pedido a Google.
  Se eligió Figtree sobre Instrument Sans porque sus números tabulares son más anchos y claros en
  pantallas chicas.
- 22 nov 2026 (fase U): paleta de grafito con un toque cálido de papel (`#f4f4f0` / `#111412`) y un solo
  acento verde de tinta (`#1d6b4f` claro, `#5fbf94` oscuro). Contraste AA verificado para todos los
  textos, el acento y el rojo sobre las tres superficies en los dos temas.
- 22 nov 2026 (fase U): el cambio del dólar ya no va en verde o naranja: flecha y texto gris
  ("Q 0.0116 más que ayer"). Si el dato anterior no es de ayer, dice la fecha ("más que el 3 nov"),
  para no llamar "ayer" a un dato de hace días. La misma frase se usa en la app, la página
  /tipo-cambio-hoy, el texto de WhatsApp y la imagen del día.
- 22 nov 2026 (fase U): el sello (`Banguat · 22 nov 2026`) es el único componente para fuente y fecha.
  Las fuentes largas se acortan (Banco de Guatemala → Banguat, Superintendencia de Bancos → SIB, etc.) y
  la fuente completa queda en el `title`. Cuando el campo "fuente" de una tasa es una nota ("Sitio de la
  cooperativa", "No encontramos la tasa publicada en línea"), el sello muestra el sitio web y la nota va
  al lado. No se cambió ningún dato.
- 22 nov 2026 (fase U): guilloché (roseta de billete) al 7% de opacidad, solo en la tarjeta del dólar. Se
  revisó en claro y oscuro: se lee como papel de billete y no compite con la cifra, así que se quedó.
- 22 nov 2026 (fase U): calculadoras con gráfica: columnas mes a mes (lo que pones en gris, intereses en
  verde) en ahorro y meta; barra partida en plazo fijo (tu dinero / interés neto) e inflación (lo que
  podrás comprar / lo que pierdes, en rojo porque es una pérdida real). Mismas fórmulas que antes.
- 22 nov 2026 (fase U): se quitaron emojis de toda la interfaz y del texto de WhatsApp (💵 📰 💡). Los
  `icono` de `data/cursos.json` siguen en el archivo (no se tocan datos) pero ya no se muestran.
- 22 nov 2026 (fase U): frases que no se podían comprobar, quitadas o cambiadas: "Cada año miles de
  guatemaltecos pierden sus ahorros…" (Invertir) → "Muchas estafas se presentan como negocios que
  prometen mucho"; "Audiencia en Guatemala, mayoritariamente desde celular" (Anúnciate) → "La app está
  hecha para usarse desde el celular, con pocos datos"; "Uso mayoritario desde celular con datos móviles;
  la app pesa menos de 100 KB" (media kit) → "la página principal pesa menos de 150 KB sin contar
  imágenes" (lo comprueba `npm test`).
- 22 nov 2026 (fase U): "Esto NO es inversión" pasó a "Esto no es inversión" (sin mayúsculas de grito);
  "Tus opciones reales" → "Tus opciones en Guatemala"; "Resumen automático" quedó como texto pequeño
  gris, sin pastilla.
- 22 nov 2026 (fase U): logo nuevo: el nombre en Figtree 600 y una Q con la cola larga del quetzal, en un
  solo color. Ícono de la app, ícono enmascarable, favicon y og-image se generan con
  `node scripts/iconos.mjs`; se borró `public/og-image.svg` (no se usaba). Imagen del día: papel claro,
  tinta verde, sello con fuente y fecha, sin mayúsculas.
- 22 nov 2026 (fase U): en pantallas de 900 px o más, Hoy e Invertir van a dos columnas (máximo 1120 px)
  y las cuatro pestañas suben a la cabecera; la barra inferior se oculta.
- 22 nov 2026 (fase U): no se hizo el video de historia del punto 10 porque esta Mac no tiene Playwright
  ni ffmpeg. En su lugar, `docs/unslop/antes-despues.png` con Hoy antes y después lado a lado. Las
  capturas se toman con `scripts/capturas.mjs` (Chrome sin ventana, sin dependencias).
- 22 nov 2026 (fase U): caché del service worker v15 → v17 (v16 salió en la primera publicación del rediseño; v17 con el arreglo de saltos de diseño).
- 22 nov 2026 (fase U): como la app aún no se sube a Google Play, se rehicieron con el diseño nuevo el
  gráfico destacado (`android/grafico-destacado.png`, ahora lo genera `scripts/iconos.mjs`; se borró el
  `.svg` viejo) y las capturas de `android/capturas/` (780×1560, tomadas del sitio publicado con
  `node scripts/capturas.mjs https://hoy.compoundclub.fyi android/capturas play`).
- 22 nov 2026 (revisión mensual): indicadores. Inflación de octubre 4.38% (acumulada 3.99%, mensual
  −0.18%) y canasta básica de octubre Q986.95 urbana / Q767.51 rural, del INE publicadas el 9 nov (el
  PDF del INE no se puede abrir desde aquí; las cifras coinciden en Prensa Libre, Soy502 y Prensa Latina,
  que citan el informe del INE). Combustibles: tabla oficial del MEM del 16 nov (superior Q31.47, regular
  Q28.96, diésel Q40.06); algunos medios publicaron otras cifras, se usó la del MEM. Remesas de octubre
  (US$2,469.2 millones) con `node scripts/indicadores.js`. Tasa líder sin cambios (3.50%); la próxima
  sesión de la Junta Monetaria es el 25 nov 2026. El valor inicial de la calculadora de inflación pasó a
  4.38%.
- 22 nov 2026 (revisión mensual): tasas de Invertir verificadas en tasas.gt el 20 nov. Plazo fijo: COPAR
  5.75% → 6.50%; Azteca pasa a su mejor producto a 1 año ("Inversión Azteca Creciente", 6.50% efectiva,
  desde Q1,000); se agregan ENGADI, Cuscatlán, Nexa y Vivibanco; G&T pasa a la tabla general de
  tasas.gt. Ahorro: se muestra el mejor producto sin plazo de cada entidad. BAM "Cuenta Nequi" (8.00%) y
  Bantrab "La Colmenita MLB" (5.00%) suben al principio; se agregan Ficohsa, Antigua, Ecosaba, Vivibanco
  y Promerica. Banco Industrial "Planes de Inversión" ahora solo anuncia un máximo ("hasta 4.50%"), así
  que se cambió por "Ahorro SOS" (1.50%). Las cuentas con plazo (BAC Incrementa, ahorro programado) no
  entran porque la lista es de dinero siempre disponible.
- 22 nov 2026 (revisión mensual): las pruebas que esperan cifras exactas (dato del día, antigüedad,
  página de inflación) usan ahora una copia fija, `tests/fixtures/indicadores-2026-11-03.json`, para que
  actualizar los datos cada mes no las rompa. La prueba que valida campos sigue leyendo los datos reales.
  Caché del service worker v18.
- 22 nov 2026 (fase 11): Raúl eligió el nombre **Al cambio** (lo escribió así, con "cambio" en minúscula;
  se respeta tal cual) y la paleta **Quetzal vivo**. El nombre sale de `site.config.json` y se cambió en
  todas las páginas, manifest, imagen del día, texto de WhatsApp, media kit, ficha y manifest de Google
  Play. No se cambiaron los nombres internos (Worker `quetzal-hoy`, KV, `package.json`, alias de la
  llave de Android, paquete `fyi.compoundclub.hoy`) ni las claves guardadas en el celular
  (`quetzal-hoy:progreso`, `:premium`, `:instalar`), para que nadie pierda su avance de cursos.
- 22 nov 2026 (fase 11): logo nuevo: una C de "cambio" con un punto rojo (el pecho del quetzal) y la
  punta dorada de la pluma. Se probaron otras ideas (flechas de cambio, moneda con plumas); la C fue la
  más clara en tamaño chico. Ícono de la app sobre verde hondo.
- 22 nov 2026 (fase 11): la Fase U pedía "un acento usado poco" y Raúl sintió la app plana. Se mantiene
  lo que la hacía confiable (sello de fuente y fecha, Figtree, sin emojis, sin degradados, el dólar sin
  rojo ni verde) y se agregan bloques de color con sentido: cabecera verde hondo, tarjeta del dólar en
  jade con la cifra crema y el punto de hoy dorado, dato del día en dorado, mosaicos de color con íconos
  de línea en indicadores y noticias (el tema sale de palabras del titular), portadas de color en los
  cursos, punto de color para el riesgo y pastilla detrás de la pestaña activa. DISENO.md actualizado.
- 22 nov 2026 (fase 11): contraste AA comprobado para cada combinación nueva en claro y oscuro. Para que
  el texto secundario crema pase AA, la tarjeta del dólar usa `#0a6b4b` (un poco más oscuro que el jade
  de los botones). Lighthouse móvil en vivo: rendimiento, accesibilidad, buenas prácticas y SEO en 100.
- 22 nov 2026 (fase 11): capturas antes y después en `docs/fase-11/`; capturas de Google Play y gráfico
  destacado rehechos con el nombre y los colores nuevos. Caché del service worker v19.
- 22 nov 2026 (correcciones tras revisar en vivo, pedido de Raúl):
  1. **Instalar:** la tarjeta flotante pasó a ser una barra de una línea encima de las pestañas. Sale desde
     la segunda visita (se cuenta una por sesión en `quetzal-hoy:visitas`), con instrucciones según el
     sistema: Android con aviso del navegador → botón "Instalar"; Android sin aviso → "menú ⋮ y luego
     Instalar app"; iPhone en Safari → "Compartir y luego Agregar a inicio"; iPhone en otro navegador →
     "abre en Safari". En computadora solo sale si el navegador ofrece instalar. Mientras se ve, la página
     suma su alto abajo (`body.con-barra-instalar`), así nunca tapa contenido. La X la oculta para siempre.
     Android se detecta antes que iPad, porque iPadOS se presenta como Mac táctil y confundía a algunos
     Android.
  2. **Gráfica del dólar:** el eje nunca muestra menos de Q0.05 (centrado en los datos) y arriba va el
     cambio del período: "+Q 0.007 en 7 días", "Sin cambio en 1 año". Se escribe "Q 0.007" con espacio,
     igual que todas las cifras en quetzales de la app.
  3. **Noticias sin resumen:** la causa era que Cloudflare retiró el modelo `@cf/meta/llama-3.1-8b-instruct-fp8`
     el 20 nov 2026 (error 5028); desde ese día las 8 llamadas fallaban y solo se mostraban titulares.
     Ahora se usa **Gemma 4** (`@cf/google/gemma-4-26b-a4b-it`, sin el modo de razonamiento, unas 5
     neuronas por noticia) y, si falla, **Llama 3.3 70B** como respaldo. El último error de la IA queda en
     `/api/noticias/uso` (`errorIa`) para notarlo rápido. Las reglas no cambiaron: la IA solo ve titular y
     descripción del RSS, la validación descarta resúmenes con cifras que no están en la fuente o con más
     frases de las permitidas, y en ese caso se muestra solo el titular. Se volvió a correr la tarea de
     noticias del 22 nov: 7 de 8 con resumen y "¿Cómo te afecta?", 1 descartada por la validación, 32
     neuronas. Se probaron los dos modelos en vivo antes de cambiar.
     **Categorías:** el tema ahora se decide por puntos (palabra en el titular = 2, en el resumen = 1) y no
     por el primer tema que coincidía; mencionar al Banguat como fuente ya no cuenta como "Bancos". El café
     y las exportaciones salen como "Comercio".
  4. **Restos de plantilla quitados:** cuadritos de color detrás de los íconos (indicadores y noticias),
     fondo dorado del dato del día, portadas de color de los cursos, fondos de color en bonos y en el aviso
     de Invertir. La cabecera también volvió a ser neutra, porque la instrucción fue que la tarjeta del dólar
     sea lo único con color fuerte en Hoy; el logo sigue en color. DISENO.md actualizado.
  5. **Contenido en el HTML (SEO):** el HTML de Hoy, Noticias e Invertir sale de `public/render.js`, un
     módulo que usan el Worker y el navegador. El Worker arma la portada con HTMLRewriter (tipo de cambio,
     dato del día, indicadores, noticias, opciones, tasas, bonos y estafas) y el navegador solo conecta los
     botones; si el Worker no pudo, el navegador lo pinta como antes. `app.js` pasó a ser un módulo. En
     `wrangler.jsonc`, `run_worker_first` manda las páginas y la API al Worker y deja los archivos estáticos
     directos (con solo `["/"]`, la API y las páginas SEO daban 404: se probó y corrigió antes de publicar).
     Aprende sigue cargándose en el navegador (no estaba en el pedido).
  Un error propio en el camino: la barra de instalar usaba el mismo nombre de variable que la barra de
  avance de los cursos y Aprende dejó de cargar unos minutos en vivo. Se corrigió, se agregó una prueba que
  detecta nombres repetidos en `app.js` y se subió el service worker para que nadie se quede con la copia
  rota. Caché del service worker v23. Capturas en `docs/fase-11/correcciones/`. Lighthouse móvil en vivo:
  100 en todo, CLS 0, 102 KB transferidos.
- 22 nov 2026 (pestañas que no cambiaban): Raúl vio que al tocar Noticias, Invertir o Aprende se quedaba en
  Hoy. Causa: la página nueva ya no traía el `onclick` de las pestañas (lo hacía app.js), y un celular que
  todavía tenía guardado el app.js anterior (el service worker servía el código desde su caché) o la
  portada anterior (el Worker la mandaba con `max-age=300`) mezclaba una versión vieja con una nueva y las
  pestañas quedaban sin conectar. Se reprodujo en el navegador antes de corregir. Arreglos: (1) las pestañas
  van en un script pequeño dentro de index.html, que no depende de app.js; app.js trae un respaldo por si la
  página es vieja; (2) el service worker pide la página, el código y los estilos a la red primero, sin usar
  copias del navegador (`cache: 'no-cache'`), y usa su caché solo sin conexión; (3) la portada del Worker va
  con `Cache-Control: no-cache`. Se probó con página nueva + app.js viejo, con página vieja + app.js nuevo y
  normal: las cuatro pestañas cambian. Caché del service worker v25. Prueba nueva en `tests/sitio.test.js`.
- 30 dic 2026 (fase 14): publicada con el permiso de Raúl. Commit `40d6aba`, versión `b28d041f`.
- 30 dic 2026 (fase 15): la pestaña "Invertir" ahora se llama **Dinero** y empieza por préstamos. El `id` interno
  sigue siendo `invertir` para no romper enlaces guardados.
- 30 dic 2026 (fase 15): tasas en `data/prestamos.json`. Promedios del cuadro V.4 del Banguat (nov 2026,
  preliminar: tarjeta 47.6%, consumo sin tarjeta 18.8%, vivienda 9.3%). Tarjeta clásica por banco de tasas.gt
  (23 dic, consolidado de la DIACO). Vivienda de la página de BAM, G&T, BAC y Promerica. No entran Banco
  Industrial, Banrural ni Bantrab en vivienda porque no se pudo confirmar su tasa en su propia página. Los
  bancos casi no publican su tasa de préstamo personal, por eso ahí solo va el promedio. **Revisión mensual:**
  actualizar este archivo y correr `node scripts/videos/hacer.cjs`.
- 30 dic 2026 (fase 15): "Pasando ahora" sale del RSS de seis medios (`avisos: true` en
  `data/fuentes-noticias.json`; Radio Sonora y TV Azteca Guate solo se usan para esto). No usa IA. Un solo cron
  cada hora, de 5:00 a 22:00, hace los avisos y también las noticias a las 6:00, 12:00 y 18:00, para no pasar de
  tres. Duración: choque 4 h, cierre 10 h, servicio y clima 12 h, horario 18 h, o hasta el día que diga el
  titular (máximo 5 días). Si un medio dice que reabrieron, se quita. Solo se guarda el último resultado en KV
  (`avisos:ultimo`).
- 30 dic 2026 (fase 15): videos sin audio, 720 × 1280, 0.8 a 1.4 MB, servidos como archivos y sin YouTube. Se
  descargan solo al tocarlos. Voz con ElevenLabs queda como opción: gasta créditos, preguntar antes.
- 30 dic 2026 (fase 15): patrocinadores: ya hay espacio apagado en `site.config.json` (resumen diario, cursos y
  enlaces). No se agregó más hasta tener visitas. Caché del service worker v29.
