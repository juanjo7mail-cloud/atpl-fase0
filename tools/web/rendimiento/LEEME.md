# Pruebas de fluidez (servidor local en 8091; versión anterior en 8092 con `git worktree`)
- `bucles.js`: en reposo todo debe dar 0 (recolocaciones, mutaciones y fotogramas pedidos). Pasarlo siempre que se toque `panel.js` o un visor.
- `visores.js <asignatura>`: recorre los visores 3D de ida y vuelta, vacía el lienzo y corta el contexto; todos deben volver con imagen.
- `desplazamiento_webkit.py`: fotogramas al desplazarse en el motor de Safari (necesita `tools/web/webkit.py`).
- `maquetacion.js`: compara el tamaño de cada visor con la versión anterior.
Reglas: no escribir un atributo si no cambia; no tocar `canvas.width` si el tamaño es el mismo (lo borra); nada de sombras difuminadas ni desenfoques en contenedores largos en táctil.
