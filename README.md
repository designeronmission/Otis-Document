# Otis — App Screens (gallery)

Screens-only preview page: hero, stats, module filter, phone-mockup grid, full-size viewer.
HTML + CSS + JavaScript + Bootstrap 5.3 — no build step, works offline.

Open `index.html` (or serve the folder with any static server).

- `index.html`      page (55 screens in 8 modules)
- `css/gallery.css` Otis theme (navy #07285e, orange #ff6501), dark by default + Light Theme toggle
- `js/gallery.js`   theme toggle, module filter, viewer (click, ← → keys, swipe on touch)
- `assets/img/`     55 optimised screenshots (WebP) + logo
- `vendor/`, `assets/fonts/`  Bootstrap, Bootstrap Icons, Roboto (local)

To add a screen: copy a `.screen-col` block inside a module and update its `data-name` and image path.
