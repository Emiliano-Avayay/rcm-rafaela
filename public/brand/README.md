# Assets de marca RCM

Colocá acá los archivos definitivos del logo (los que pasó el cliente):

- `logo-rcm.png`        → logo circular magenta con "RCM" (1080×1080, fondo del círculo).
- `logo-rcm.svg`        → versión vectorial (ideal para header/favicon, escala sin perder nitidez).
- `logo-rcm-512.png`    → versión para PWA/favicon.
- `og-image.png`        → 1200×630 para compartir en redes (OpenGraph).

Componentes que los consumen:
- `components/public/Logo.tsx`  → header del sitio.
- `components/chat/ChatWidget.tsx` → avatar del asesor (hoy usa texto "RCM").
- `app/icon.png` / `app/apple-icon.png` → favicons de Next.js (copiar `logo-rcm-512.png`).

Color de marca (muestreado del logo): **#EC008C** (magenta). Definido en `lib/design-tokens.css`.
