# Diseño de Al cambio

Fuente única de verdad del diseño. Los valores viven en `public/styles.css` (`:root`). Si algo no está
aquí, no se inventa: se usa lo que hay o se agrega aquí primero.

Revisado con la guía unslop de Damir Sokolovsky (@heydamir, CC BY 4.0).

## Dirección

**Clara y redonda, con la foto como ambiente.** Raúl eligió el estilo claro y redondo el 30 dic 2026 y luego pidió
fotos "mezcladas con el ambiente" y una app bonita, entendible y sobre todo útil. La foto nunca va en un
recuadro suelto: llena la pantalla, se funde con el fondo y le presta su color.

- **Producto.** App gratis para estar al día en Guatemala desde un celular sencillo.
- **Carácter.** Directa, tranquila, cercana.
- **Momentos.** La escena de Hoy, que sigue la hora de Guatemala, con la frase del día y el convertidor encima.
- **Firma.** El dato primero (`.dato`): cifra o fecha grande en verde y al lado la explicación. Es igual en
  fechas, noticias con cifra, teléfonos e indicadores. La cifra de una noticia sale de su titular
  (`cifraTitular`); si el titular no trae una clara, no se pone.

## Tokens

### Color

| Token | Claro | Oscuro | Uso |
|---|---|---|---|
| `--fondo` | `#ffffff` | `#0c0f0e` | Fondo |
| `--superficie-2` | ver `styles.css` | ver `styles.css` | Campos, avisos, días sin servicio |
| `--linea` / `--linea-fuerte` | ver `styles.css` | ver `styles.css` | Separadores finos |
| `--texto` / `-2` / `-3` | `#0c1210` / `#56605b` / `#646e69` | ver `styles.css` | Principal, secundario, metadatos |
| `--papel` | `#ffffff` | `#161b19` | Lo que flota sobre la foto o su tono |
| `--velo`, `--claro`, `--oscuro` | por foto | por foto | Velo bajo el texto y tono de la página (`fotos.js`) |
| `--acento` | `#087f50` | `#41cf93` | El único color de la interfaz: datos, acción y selección |
| `--mal` | `#c4321f` | ver `styles.css` | Cerrado, pérdidas y errores |

El rojo y el verde **no** dicen si el dólar subió o bajó: eso va en palabras.

### Tipografía

- **Outfit** variable, subconjunto latino, en `public/fonts/outfit-latin.woff2` (licencia OFL).
- Pesos 400, 500 y 600. Sin cursiva ni etiquetas en mayúsculas. Números tabulares.
- Tamaños: meta 14, secundario 16, cuerpo 17, tarjeta 19, sección 26, frase 32, pantalla 36, convertidor 46. Etiquetas del menú 13.
- Letra más apretada solo en cifras y títulos grandes.

### Espacio, radios y movimiento

- Escala de 4 (`--s1` a `--s16`). Margen lateral `--margen` 24 px.
- Radios: 8, 14 y 22. Toque mínimo 44 px.
- Curva única `--curva`; 150 ms para respuesta y 360 ms para la entrada de una pestaña.
  `prefers-reduced-motion` lo apaga todo.

### Layout

- Primero móvil, una columna. Desde 900 px, dos columnas y navegación arriba.
- Las secciones se separan con espacio y una línea fina. Casi nada va en caja.
- Lecturas largas: máximo 680 px.

## Componentes

- **Sello** (`sello(fuente, fecha, url)`): "Banguat, 3 nov 2026" en texto apagado, sin borde. Obligatorio en
  cada dato. Si hay enlace, el sello es el enlace.
- **Escena** (`escena`, `escenaHoy`): foto a todo lo ancho con velo de su propio color arriba, texto blanco encima y
  la parte de abajo que se deshace en el tono de la página. Cada pestaña tiene la suya. La de Hoy cambia por
  hora (`ESCENAS`: amanecer, día, tarde y noche) y por día. Elige fotos con cielo tranquilo arriba.
- **Convertidor** (`convertidorHtml`): flota sobre el final de la foto. Llega en US$1, así que también es el
  precio del dólar. Los dos lados se escriben y hay montos rápidos.
- **Lámina** (`lamina`): noticia principal o curso sobre su foto, que termina en el color de la foto. Las noticias
  chicas llevan la foto desde la orilla de la pantalla, deshecha hacia el texto. Sin foto, color liso.
- **Fotos** (`public/fotos.js`): reales, con licencia libre de Unsplash, de Guatemala y nunca de medios, de catálogo
  ni hechas con IA. En noticias van por tema, no se repiten en la misma lista y se omiten si el titular habla de
  muertes o violencia. El lugar solo se nombra si la página de la foto lo confirma. Lista en `/creditos`.
  Tamaños: `id.webp` 900×600, `id-c.webp` 240×240 y, para escenas, `id-v.webp` 900×1260 e `id-g.webp` 1800×900.
- **Lo que viene** (`proximosHtml`): días que faltan en grande, qué es, y campana para recordarlo. Los pagos de la
  persona llevan además el cheque de "ya pagué". Rojo solo si se pasó la fecha.
- **Hoja** (`.hoja`): diálogo que sube desde abajo, para anotar un pago o elegir calendario.
- **Gráfica** (`graficaSvg`): línea suave con relleno plano. Se dibuja una vez y al deslizar el dedo dice el valor de cada día. La escala nunca muestra menos de **Q0.02** y
  debajo siempre dice "Entre Q… y Q…" para no exagerar cambios chicos.
- **Semana de bancos** (`semanaHtml`): un círculo por día. Verde con cheque es abierto, mitad es medio día,
  rojo con equis es cerrado y gris es fin de semana. El estado también va en texto.
- **Fila con dato** (`.con-dato`): dato a la izquierda y explicación a la derecha, alineados a la misma línea.
- **Meses** (`.meses`): calendario con marcas de forma distinta para cierre, asueto, pago y clases.
- **Barras y medidor** (`barrasH`, `.medidor`): la barra que importa en verde y las demás en gris.
- **Botones**: principal verde (uno por bloque), secundario con borde y de texto.
- **Navegación**: cinco pestañas con ícono y texto; la activa en verde.
- **Barra de instalar**, **aviso legal** y **estado vacío**: texto y un botón, sin íconos de adorno.

Íconos: Lucide, trazo 1.5, solo donde hay una acción. La marca es el nombre en Outfit 600. El ícono de la
app conserva el quetzal. La portada para redes se genera con `node scripts/iconos.mjs`.

- **Pasando ahora** (`.ahora`): ícono en círculo gris, titular con enlace, medio y hace cuánto. Tres a la vista y el
  resto en desplegable. Si no hay avisos, la sección no aparece.
- **Calculadora de préstamo** (`#calc-prestamo`): pastillas con el tipo, tres campos, la cuota en grande y la barra
  partida: gris lo que pides, rojo los intereses.
- **Video corto** (`.mini-video`): portada 9:16 con botón blanco, título, segundos y MB. Se abre en `.hoja--video`.

## Sí y no

Sí:
- Fuente y fecha en cada dato, y comparaciones en palabras: "Q 0.0116 más que ayer".
- El HTML de Hoy, Noticias, Fechas e Invertir sale de `public/render.js` (Worker y navegador). No lo dupliques.
- Frases en tipo oración, sin punto final en títulos, botones y etiquetas.

No:
- Dibujos, texturas, temas típicos, mosaicos de color, brillos o sombras. Degradado solo para fundir una foto.
- Fotos en recuadros sueltos.
- Un segundo color de marca, emojis, exclamaciones, pesos 700+.
- Rojo o verde para el dólar.
- Cifras que no se pueden comprobar.
- Animaciones en bucle o con rebote.

## Antes de cada reporte

Toda pantalla nueva o cambiada pasa la checklist de `.claude/skills/unslop/SKILL.md`. Capturas con
`node scripts/capturas.mjs http://localhost:8787 <carpeta>` (390 px claro y oscuro, Hoy a 1280 px).
