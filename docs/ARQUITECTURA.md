# RCM Rafaela — Plano Técnico de la Plataforma

E-commerce + CMS interno para tienda de celulares multimarca (iPhone / Android) con
financiación local, escasez en tiempo real y asesor virtual con IA.

---

## 1. Stack tecnológico

| Capa | Elección | Por qué |
|------|----------|---------|
| Framework | **Next.js 15 (App Router, RSC)** | SSR/ISR para LCP < 1.5s, API routes para el backend en el mismo repo |
| Estilos | **Tailwind CSS v4** + tokens en `lib/design-tokens.css` | Identidad RCM centralizada en variables CSS |
| DB + Auth + Storage + Realtime | **Supabase (Postgres)** | Realtime para stock, RLS para seguridad, Storage para fotos, Auth para el admin |
| IA | **Anthropic Claude (Haiku 4.5)** | Chat de ventas rápido y barato con tool-use para cotizar |
| Pagos | **Mercado Pago (Checkout API + Bricks)** | Estándar en Argentina, tarjeta + cuotas |
| Imágenes | `next/image` + Supabase Storage (transform) | WebP/AVIF automático, lazy-load |
| Deploy | **Vercel** (edge para `/api/chat`) | CDN global, edge functions, previews |

### Presupuesto de performance (objetivo LCP < 1.5s)
- Catálogo renderizado en servidor con **ISR** (`revalidate` corto) — HTML listo, sin spinner.
- Imágenes `next/image` con `priority` solo en el hero; resto lazy.
- Realtime de stock se hidrata DESPUÉS del primer paint (no bloquea LCP).
- Fuentes con `next/font` (self-host, `display: swap`).
- Chatbot y WhatsApp float cargados con `next/dynamic` (fuera del bundle inicial).

---

## 2. Estructura de archivos

```
RCM/
├─ app/
│  ├─ (public)/                 # Panel Público
│  │  ├─ layout.tsx             # header con logo RCM + WhatsAppFloat + ChatWidget
│  │  ├─ page.tsx               # Hero + financiación + destacados
│  │  ├─ catalogo/page.tsx      # Grid de ProductCard (ISR)
│  │  └─ producto/[slug]/page.tsx
│  ├─ (admin)/                  # Panel de Administración (protegido)
│  │  └─ admin/
│  │     ├─ layout.tsx          # guard de sesión (es_admin)
│  │     ├─ page.tsx            # dashboard
│  │     ├─ productos/          # CRUD + uploader de fotos + editar stock
│  │     └─ finanzas/           # editar tasas, requisitos y reglas_ia
│  └─ api/
│     ├─ chat/route.ts          # Asesor Virtual (Anthropic + tool simular_cuotas)
│     ├─ checkout/route.ts      # crea preferencia Mercado Pago
│     └─ webhooks/mercadopago/  # confirma pago, descuenta stock
├─ components/
│  ├─ public/ ProductCard.tsx · WhatsAppFloat.tsx · Hero.tsx · FinanciacionBanner.tsx
│  ├─ admin/  ProductForm.tsx · StockEditor.tsx · ReglasIAForm.tsx
│  └─ chat/   ChatWidget.tsx
├─ lib/
│  ├─ design-tokens.css         # identidad visual RCM
│  ├─ financiacion.ts           # cálculo de cuotas (front + bot)
│  ├─ ai/systemPrompt.ts        # inyección de contexto del bot
│  └─ supabase/ client.ts · server.ts
└─ supabase/schema.sql          # esquema + RLS + realtime
```

---

## 3. Modelo de datos (resumen — ver `supabase/schema.sql`)

```
marcas ──< productos ──< producto_imagenes
                   └──< variantes (color/capacidad + STOCK)   ← fuente de verdad
config_finanzas (singleton: tasas, planes, requisitos, reglas_ia, whatsapp)
perfiles_admin (extiende auth.users: rol owner/staff)
conversaciones ──< mensajes        (leads del chatbot)
pedidos                             (Mercado Pago)
v_stock_producto (vista: disponible = Σ stock − reservado)
```

Decisiones clave:
- **El stock vive en `variantes`**, no en `productos`, para soportar 256GB/Negro vs
  128GB/Azul con inventarios distintos. El front muestra el agregado (`v_stock_producto`).
- **`config_finanzas` es una fila única** editable desde el admin: el chatbot la lee en
  cada request → cambiar tasas/reglas NO requiere tocar código ni redeploy.
- **RLS estricto**: público solo lee catálogo activo; escritura solo `es_admin()`.

---

## 4. Flujos críticos

### a) Escasez en tiempo real
1. Admin cambia `variantes.stock` → Postgres emite cambio.
2. Supabase Realtime lo publica al canal `stock-<id>`.
3. `ProductCard` recalcula `v_stock_producto` y actualiza el texto.
4. Si `disponible < 3` → texto en rojo `--rcm-urgencia` + pulse (gatillo de urgencia).

### b) Asesor Virtual (chatbot)
1. `ChatWidget` → `POST /api/chat` con el historial.
2. El route **arma el system prompt en vivo**: `config_finanzas` + catálogo con stock.
3. Claude responde; si el cliente da presupuesto/recibo, invoca la tool
   `simular_cuotas` → el server calcula con `lib/financiacion.ts` (tasa real).
4. El bot devuelve la cuota aproximada y **deriva al WhatsApp humano** para la firma.

### c) Checkout Mercado Pago
1. `POST /api/checkout` reserva stock (`variantes.reservado++`) y crea la preferencia.
2. Cliente paga en MP.
3. Webhook `webhooks/mercadopago` confirma: `pedidos.estado = pagado`,
   descuenta `stock`, libera `reservado`. Realtime actualiza el front solo.

---

## 5. Hoja de ruta de desarrollo (por sprints)

**Sprint 0 — Cimientos (2-3 días)**
- [ ] `create-next-app` + Tailwind + tokens RCM + fuentes (Montserrat/Inter).
- [ ] Proyecto Supabase + correr `schema.sql` + buckets de Storage.
- [ ] Variables de entorno (`.env.example`).

**Sprint 1 — Panel Público / conversión (1 sem)**
- [ ] Layout con header (logo RCM) + `WhatsAppFloat`.
- [ ] Hero ("Tu próximo celular, financiado en cuotas fijas") + banners de financiación.
- [ ] `catalogo` con `ProductCard` (ISR) + escasez en realtime.
- [ ] Página de producto con galería + simulador de cuotas.

**Sprint 2 — Admin / CMS (1 sem)**
- [ ] Login (Supabase Auth) + guard `es_admin`.
- [ ] CRUD de productos + uploader de fotos a Storage.
- [ ] Editor de stock instantáneo (refleja en público vía realtime).
- [ ] Form de `config_finanzas` (tasas, requisitos, `reglas_ia`).

**Sprint 3 — IA / Asesor Virtual (4-5 días)**
- [ ] `/api/chat` con Anthropic + tool `simular_cuotas`.
- [ ] `ChatWidget` con identidad RCM + atajos.
- [ ] Persistir leads (`conversaciones`/`mensajes`) + derivación a WhatsApp.

**Sprint 4 — Pagos (4-5 días)**
- [ ] `/api/checkout` (preferencia + reserva de stock).
- [ ] Webhook MP + descuento de stock atómico.
- [ ] Estados de pedido en el admin.

**Sprint 5 — Pulido y performance (3-4 días)**
- [ ] Lighthouse ≥ 95, LCP < 1.5s, SEO/OpenGraph, sitemap.
- [ ] Analítica de conversión (eventos: ver producto, click WhatsApp, simular).
- [ ] QA mobile (la mayoría del tráfico viene de Instagram en celular).

---

## 6. Seguridad (checklist)
- `SUPABASE_SERVICE_ROLE_KEY` y `ANTHROPIC_API_KEY` solo en server.
- RLS activado en todas las tablas; público nunca ve `reglas_ia` crudas
  (exponer solo lo necesario; el bot la usa server-side).
- Validar firma del webhook de Mercado Pago (`MP_WEBHOOK_SECRET`).
- Rate-limit en `/api/chat` (evitar abuso de tokens del LLM).
- Descuento de stock dentro de transacción/RPC para evitar sobreventa.
