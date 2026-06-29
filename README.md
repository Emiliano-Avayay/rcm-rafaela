# RCM Rafaela — Web de celulares financiados

E-commerce + panel de administración para RCM Rafaela. Next.js 15 + Tailwind v4 +
Supabase + Mercado Pago + asesor virtual con IA (Claude).

La web **arranca en modo demo** (con datos de ejemplo) sin necesidad de configurar nada.
Conectás Supabase / Mercado Pago / Anthropic para pasarla a producción.

## 🚀 Cómo levantarla (local)

Requiere Node.js 18.18+.

```bash
npm install
npm run dev
```

Abrí http://localhost:3000  → sitio público.
Abrí http://localhost:3000/admin → panel de gestión (en demo entra sin login).

> Sin variables de entorno, la web usa datos de demo (`lib/data.ts`). El catálogo,
> las tarjetas con escasez, el simulador de cuotas y el chatbot funcionan igual.

## 🔌 Pasar a producción (conectar servicios)

1. **Copiá** `.env.example` → `.env.local` y completá las claves.
2. **Supabase**: creá un proyecto, abrí el SQL Editor y corré `supabase/schema.sql`.
   - Creá un usuario en Authentication → Users.
   - Insertá su id en `perfiles_admin` con `rol = 'owner'`.
   - Creá un bucket público `productos` en Storage para las fotos.
3. **Anthropic**: poné `ANTHROPIC_API_KEY` para activar el asesor con IA real
   (sin la key, el chat responde con respuestas guía + derivación a WhatsApp).
4. **Mercado Pago**: poné `MP_ACCESS_TOKEN` para habilitar el checkout.
5. **Logo**: dejá `public/brand/logo-rcm.png` (ver `public/brand/README.md`).

## 🗂️ Estructura

```
app/(public)   → sitio público: home, catálogo, producto
app/(admin)    → panel: login, dashboard, productos/stock, finanzas/IA
app/api        → chat (IA), checkout, webhook de Mercado Pago
components/     → Header, Hero, ProductCard, ChatWidget, WhatsAppFloat, etc.
lib/           → data (catálogo + demo), financiacion, ai, supabase, actions
supabase/      → schema.sql (tablas + RLS + realtime)
docs/          → ARQUITECTURA.md (plano completo y hoja de ruta)
```

## ✨ Funciona desde el día 1
- Catálogo con **escasez en tiempo real** (stock < 3 en rojo).
- **Simulador de cuotas** en cada producto.
- **Asesor virtual** (chatbot) con derivación a WhatsApp.
- **WhatsApp flotante** persistente.
- **Panel admin** para editar stock al instante y las reglas del bot sin tocar código.

Identidad visual de RCM (magenta #EC008C sobre negro premium) en `app/globals.css`.
