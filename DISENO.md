# Diseño de Al cambio

Fuente única de verdad del diseño. Los valores viven en `public/styles.css` (`:root`). Si algo no está
aquí, no se inventa: se usa lo que hay o se agrega aquí primero.

Revisado con la guía unslop de Damir Sokolovsky (@heydamir, CC BY 4.0).

## Dirección

**Clara y redonda, con fotos.** Raúl la eligió el 30 dic 2026 entre tres versiones limpias, después de descartar los
dibujos, el huipil y los temas ilustrados. Lo visual sale de la letra, el espacio y los datos en grande,
y las fotos reales, nunca de decoración.
El mismo día pidió sumarle fotos porque sola se veía simple.

- **Producto.** App gratis para estar al día en Guatemala desde un celular sencillo.
- **Carácter.** Directa, tranquila, cercana.
- **Momentos.** La foto de Guatemala del día al abrir Hoy, y la cifra del dólar, enorme, con su gráfica.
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
| `--acento` | `#087f50` | `#41cf93` | El único color: datos, acción y selección |
| `--mal` | `#c4321f` | ver `styles.css` | Cerrado, pérdidas y errores |

El rojo y el verde **no** dicen si el dólar subió o bajó: eso va en palabras.

### Tipografía

- **Outfit** variable, subconjunto latino, en `public/fonts/outfit-latin.woff2` (licencia OFL).
- Pesos 400, 500 y 600. Sin cursiva ni etiquetas en mayúsculas. Números tabulares.
- Tamaños: meta 14, secundario 16, cuerpo 17, tarjeta 19, sección 26, pantalla 36, dólar 92.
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
- **Dólar** (`tarjetaTipoCambio`): "Un dólar vale", cifra a dos decimales, y la referencia exacta abajo.
- **Fotos** (`public/fotos.js`, `portadaFoto`, `fotoHtml`, `miniatura`): reales y con licencia libre de
  Unsplash, nunca de medios ni generadas con IA. Esquinas de 22 px, crédito debajo y lista completa en
  `/creditos`. Hoy cambia de foto cada día (`FOTOS_DEL_DIA`). En noticias van por tema (`FOTOS_TEMA`), dicen
  "Foto ilustrativa", no se repiten en la misma lista y se omiten si el titular habla de muertes o violencia.
  Solo se nombra el lugar cuando la página de la foto lo confirma. Tamaños: `id.webp` 880×587, `id-c.webp`
  240×240 y `id-g.webp` 1600×640 para portadas; todas menos la primera se cargan al bajar.
- **Gráfica** (`graficaSvg`): línea suave con relleno plano. La escala nunca muestra menos de **Q0.02** y
  debajo siempre dice "Entre Q… y Q…" para no exagerar cambios chicos.
- **Semana de bancos** (`semanaHtml`): un círculo por día. Verde con cheque es abierto, mitad es medio día,
  rojo con equis es cerrado y gris es fin de semana. El estado también va en texto.
- **Fila con dato** (`.con-dato`): dato a la izquierda y explicación a la derecha, alineados a la misma línea.
- **Meses** (`.meses`): calendario con marcas de forma distinta para cierre, asueto, pago y clases.
- **Barras y medidor** (`barrasH`, `.medidor`): la barra que importa en verde y las demás en gris.
- **Botones**: principal verde (uno por bloque), secundario con borde y de texto.
- **Navegación**: cinco pestañas solo con texto; la activa en tinta y peso 600.
- **Barra de instalar**, **aviso legal** y **estado vacío**: texto y un botón, sin íconos de adorno.

Íconos: Lucide, trazo 1.5, solo donde hay una acción. La marca es el nombre en Outfit 600. El ícono de la
app conserva el quetzal. La portada para redes se genera con `node scripts/iconos.mjs`.

## Sí y no

Sí:
- Fuente y fecha en cada dato, y comparaciones en palabras: "Q 0.0116 más que ayer".
- El HTML de Hoy, Noticias, Fechas e Invertir sale de `public/render.js` (Worker y navegador). No lo dupliques.
- Frases en tipo oración, sin punto final en títulos, botones y etiquetas.

No:
- Dibujos, texturas, temas típicos, mosaicos de color, degradados, brillos o sombras.
- Un segundo color de marca, emojis, exclamaciones, pesos 700+.
- Rojo o verde para el dólar.
- Cifras que no se pueden comprobar.
- Animaciones en bucle o con rebote.

## Antes de cada reporte

Toda pantalla nueva o cambiada pasa la checklist de `.claude/skills/unslop/SKILL.md`. Capturas con
`node scripts/capturas.mjs http://localhost:8787 <carpeta>` (390 px claro y oscuro, Hoy a 1280 px).
