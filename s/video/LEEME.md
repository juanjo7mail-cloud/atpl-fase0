# Vídeos de la cabecera

Sube aquí estos archivos (nombre exacto, en minúsculas). Si uno falla, en su lugar entra la animación.

| Archivo | Cuándo se ve |
|---|---|
| `hero-atpl-day.mp4` | ATPL, dispositivo en modo claro |
| `hero-atpl-night.mp4` | ATPL, dispositivo en modo oscuro |
| `hero-init-day.mp4` | Fase Inicial, modo claro |
| `hero-init-night.mp4` | Fase Inicial, modo oscuro |

Opcional: el mismo nombre en `.webm` (VP9). Chrome, Edge y Firefox lo prefieren; iPhone, iPad y Safari usan siempre el `.mp4`, que es el obligatorio.

## Especificaciones

- 1920 × 1080 (16:9), 24 o 30 fps constantes.
- 8 a 12 segundos, con el último fotograma igual al primero.
- MP4: H.264 Main, nivel 4.0, 4:2:0 de 8 bits, sin pista de audio, «fast start» / «web optimized».
- Peso ideal 2–4 MB. Máximo recomendado 5 MB. Por encima de 12 MB la web lo ignora.
- Encuadre: avión centrado al 62 % del ancho y al 45 % del alto; no más de un tercio del ancho ni del 17 % del alto. La mitad izquierda, tranquila (va el título). En las asignaturas solo se ve una franja central.
- Sin rótulos, matrículas, logotipos de aerolíneas ni personas reconocibles.

Compresión con ffmpeg:

    ffmpeg -i original.mp4 -an -vf "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=30" -c:v libx264 -profile:v main -level 4.0 -preset slow -crf 25 -maxrate 3500k -bufsize 7000k -pix_fmt yuv420p -movflags +faststart hero-atpl-day.mp4
    ffmpeg -i original.mp4 -an -vf "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=30" -c:v libvpx-vp9 -b:v 0 -crf 36 -row-mt 1 hero-atpl-day.webm

## Prompts

**hero-atpl-day** — Photorealistic cinematic aerial footage, air-to-air tracking shot of a modern single-aisle twin-engine airliner, clean white fuselage with a deep navy blue tail and a thin red accent, no text, no logos. Exact side view, the aircraft flies from left to right at constant speed and holds a fixed position in the frame, centred at 62 percent of the width and slightly above the middle, occupying one third of the frame width. Early morning golden light, soft layered clouds below drifting steadily to the left, hazy mountains on the horizon, the left half of the frame is calm open sky. Landing gear and flaps retracted, realistic wing flex, subtle engine heat haze. Shot on a stabilised 85 mm lens, natural colour grading, fine film grain, high dynamic range. Camera locked relative to the aircraft, seamless loop, first and last frame identical.

**hero-atpl-night** — Same shot and framing as above at blue hour just after sunset: deep blue sky with a thin orange band on the horizon, city lights glowing far below through broken clouds, warm light in the cabin windows, steady green navigation light on the right wingtip, white strobes and a red beacon flashing at a realistic one-second interval. Low-key exposure, clean shadows, no noise, no text, no logos. Seamless loop.

**hero-init-day** — Photorealistic cinematic air-to-air tracking shot of a single-engine low-wing piston training aeroplane, four seats, fixed tricycle landing gear, white with a navy blue stripe, no registration, no text. Exact side view, flying from left to right, fixed position in the frame centred at 62 percent of the width and slightly above the middle, occupying one quarter of the frame width. The two-blade propeller is a natural motion-blurred disc. Late afternoon golden light over dry Castilian plains and low hills moving steadily to the left, light haze, the left half of the frame is calm sky and distant land. 85 mm stabilised lens, natural colour, fine film grain. Seamless loop, first and last frame identical.

**hero-init-night** — Same aeroplane, shot and framing as above at dusk: violet and blue sky, last orange light on the horizon, scattered town lights below, soft glow from the instrument panel in the cockpit, green navigation light on the right wingtip, white strobe flashing once per second. No text. Seamless loop.

**Negativo (si la herramienta lo admite)** — text, letters, logos, watermark, registration, extra engines, deformed wings, propeller blades frozen, camera shake, cuts, zoom, people, cartoon, CGI look, oversaturated.

## Hecho

- `hero-atpl-day.mp4` (28 dic 2026): clip de Kling limpiado con `tools/web/video-dia/` (avión recortado sin tren, cielo reconstruido, bucle de 10 s). Orden: `track.py`, `plate.py`, `pano2.py`, `render.py` y compresión con ffmpeg.
- `hero-atpl-day.mp4`: rótulo del fuselaje (hasta el 29 dic «Study Before Flight»; ahora, la librea SBF).
- `hero-atpl-night.mp4` (28 dic 2026): sale del mismo clip de día, reiluminado (`noche.py`). `python3 render.py noche`.
- `hero-init-day.mp4` y `hero-init-night.mp4` (28 dic 2026): Cessna EC-SBF, con `tools/web/video-init/` (`pano.py`, `render.py`, `render.py noche`). Ya están los cuatro.

## Importante al cambiar un vídeo

Cada vídeo lleva su portada (`.webp`, primer fotograma exacto) y una versión escrita en la web. Después de sustituir un `.mp4` hay que ejecutar `python3 tools/web/portadas.py`; si no, los navegadores pueden seguir mostrando el anterior. Pruebas: `tools/web/parpadeo.js` (graba cada fotograma) y `tools/web/video-prueba.js` (respaldo).

**Qué se ve si algo falla:** la portada, nunca otra escena. Si el navegador exige un toque (iPhone con bajo consumo), el vídeo arranca al tocar la pantalla. El motor antiguo solo entra si no se puede cargar ni el vídeo ni la portada. Diagnóstico en el propio móvil: `studybeforeflight.app/?video` escribe en pantalla qué ha pasado.

**Fase Inicial: avioneta real** (`tools/web/video-real/`). Parte de una grabación vertical 1036×1842 que aportó Juanjo (no se guarda en el repositorio). Espejo horizontal, matrícula `EC-SBF` (los rótulos originales quedarían al revés), 1920×1080 a 60 fps, bucle de 8 s.
- Nitidez: cada imagen es la fusión de 7 fotogramas alineados (`sr.py`), no un simple escalado. Los márgenes salen de un panorama del mismo paisaje (`mos3.py`); el extremo izquierdo es una continuación por espejo y el cielo alto está generado.
- 60 fps: se interpola con el movimiento medido del avión y del paisaje por separado.
- Bucle: fundido de 2,5 s en el que las dos tomas se llevan al mismo encuadre, la misma silueta y el mismo color; el reinicio cae donde el paisaje casi no se mueve.
- Un solo fotograma clave (`-g 480`): con más, se nota un salto de imagen. 1080p a 60 fps exige nivel 4.2.
- Noche: solo la verde del ala derecha (la visible) y su destello.
- Noche, 28 dic (tarde): chapa y alas más claras, panza con luz cálida y cabina más viva (`avion` en `noche_r.py`). Solo la noche: `cine60.py parte 0|1 2 noche`.
Orden: `trk` → `trk3` → `sr` → `mos2` → `cola` → `mate3` → `mos3` → `helimate` → `ruedas` → `mate4 0|1` (unir en `mate60s.npy`) → `cine60.py parte 0|1 2` → `enc60.sh`. La Cessna anterior sigue en `tools/web/video-init/`.

## 28-12-2026 (tarde): A320 de noche más luminoso y encuadre de la barra
- `hero-atpl-night.mp4`: mismo clip de día y mismos intermedios; solo cambia `tools/web/video-dia/noche.py` (luz del fuselaje, cola azul marino levantada, cielo y nubes con más luna). x264 crf 19.4, 24 fps, 240 fotogramas, un solo fotograma clave.
- Barra de asignatura (`home.css`): el avión se centra por fórmula en la franja `--hb`. `--px/--py` es el centro del avión dentro del clip: si se cambia un clip, hay que volver a medirlo (Inicial .62/.395; ATPL .62/.443).
- `tools/web/webkit.py`: cliente mínimo para probar con WebKitGTK (motor de Safari): `apt-get install webkit2gtk-driver xvfb`.

## 29-12-2026: vaivén del A320 y bucle continuo
- `render.py`: `AM` (amplitud vertical, px de 1080) y `CB` (cabeceo, grados) pasan de 6 y 0,16 a 13 y 0,36. Se cambian ahí y valen para día y noche.
- El vídeo de la barra vuelve a ir siempre en bucle, también en móvil y tableta. Solo se para si la portada sale de la pantalla o la pestaña está oculta.

## 29-12-2026 (tarde): Fase Inicial con la GA8 en HD
- `hero-init-day.mp4` y `hero-init-night.mp4`: 1920×1080, 60 fps, 10 s, bucle. Receta en `tools/web/video-ga8/`: `recorte.py` (recorte del primer fotograma del clip 4K), `pinta.py` (sin G-HTFU, AIRVAN ni bandera; EC-SBF y franja dorada), `escena.py parte k 2` (montaje día y noche) y `enc.sh`.
- Paisaje: sierra y pueblo reales del clip del embalse, reducidos a su resolución nativa (antes iban ampliados). El agua, la orilla, la hélice y las luces están generadas; las olas se repiten justo cada 10 s, así que no necesitan fundido.
- Los clips originales no se guardan en el repositorio. Centro del avión en el clip: .617/.426 (`--px/--py` en `home.css`).

## 29-12-2026 (tarde): A320 con la librea SBF
- `tools/web/video-dia/emblema.py`: tres plumas rojas en la deriva y letras `SBF` con filo dorado en el fuselaje delantero, de día y de noche. Los trazados se leen de `#sbfMark` en `index.html`: si cambia el logotipo, basta con volver a ejecutar `render.py`, `render.py noche` y `enc.sh dia 16.8 d.mp4` / `enc.sh noche 19.4 n.mp4`. Mismo encuadre, luz, vaivén y bucle.

## 29-12-2026 (tarde): la GA8 con la librea SBF
- `tools/web/video-ga8/pinta.py`: tres plumas rojas en la deriva (`ALA_`) y `SBF` pequeño en el capó (`CAPO`; `None` lo quita). Los trazados salen de `#sbfMark` con `tools/web/video-dia/emblema.py`. `EC-SBF` no cambia. En `escena.py`, el rojo tiene su propio tono de noche.
- Compresión: `enc.sh dia.mkv d.mp4 23.0` y `enc.sh noche.mkv n.mp4 21.5`. 1920×1080, 60 fps, 600 fotogramas.
