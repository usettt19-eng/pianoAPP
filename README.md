# KeysPulse — Estudio de Piano Interactivo

Aplicación web de piano para aprender desde cero con método Chord-First, roadmap de 30 días y juego estilo Synthesia.

## Contenido
- `index.html` / `app.js` / `styles.css` / `manifest.json` — app principal (PWA de una sola página, sin build).
- `KeysPulse_Tablet_Android.html` — variante empaquetada para tablet/Android.
- `aprender_piano_desde_cero.md` — guía de aprendizaje de piano desde cero.
- `NotebookLM Mind Map.png`, `NotebookLM Mind Map (1).png` — mapas mentales de referencia.

## Cómo ejecutarla
Es una app estática sin dependencias ni build: basta con abrir `index.html` en un navegador moderno (Chrome recomendado para soporte de Web MIDI).

Para usar el teclado MIDI USB o el micrófono es necesario servir la app sobre HTTPS o `localhost` (los navegadores bloquean esas APIs en `file://` u orígenes HTTP no seguros). Por ejemplo:

```
python -m http.server 8000
```

y abrir `http://localhost:8000`.
