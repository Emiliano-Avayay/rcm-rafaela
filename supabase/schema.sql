-- ============================================================
--  RCM RAFAELA — Esquema de Base de Datos (PostgreSQL / Supabase)
--  Módulos: Catálogo, Stock, Usuarios admin, Config Finanzas/IA,
--           Leads/Conversaciones y Pedidos (Mercado Pago)
-- ============================================================

-- Extensiones útiles
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm";          -- búsqueda por texto en catálogo

-- ------------------------------------------------------------
-- 1. MARCAS (multimarca: Apple, Samsung, Xiaomi, Motorola...)
-- ------------------------------------------------------------
create table marcas (
  id          uuid primary key default uuid_generate_v4(),
  nombre      text not null unique,
  slug        text not null unique,
  logo_url    text,
  orden       int default 0,
  created_at  timestamptz default now()
);

-- ------------------------------------------------------------
-- 2. PRODUCTOS  (el equipo: iPhone 15 Pro Max 256GB)
--    Stock SIMPLE: un número por producto (productos.stock).
--    Es lo que edita el admin y dispara la escasez en el front.
-- ------------------------------------------------------------
create table productos (
  id            uuid primary key default uuid_generate_v4(),
  marca_id      uuid references marcas(id) on delete restrict,
  nombre        text not null,                 -- "iPhone 15 Pro Max"
  slug          text not null unique,          -- "iphone-15-pro-max-256gb"
  descripcion   text,
  categoria     text not null default 'celular',  -- celular | accesorio | servicio
  condicion     text not null default 'nuevo',    -- nuevo | usado | refurbished
  precio        numeric(12,2) not null,        -- precio de lista en ARS
  precio_oferta numeric(12,2),                 -- opcional, precio tachado/promo
  stock         int not null default 0 check (stock >= 0), -- ÚNICA fuente de stock
  destacado     boolean default false,         -- aparece en hero/destacados
  plan_canje    boolean default true,          -- badge "Plan canje"
  financiado    boolean default true,          -- badge "100% financiado"
  garantia_meses int default 6,
  activo        boolean default true,          -- soft-delete (no romper pedidos)
  meta          jsonb default '{}'::jsonb,     -- specs libres: ram, pantalla, etc.
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);
create index idx_productos_activo   on productos(activo);
create index idx_productos_categoria on productos(categoria);
create index idx_productos_nombre_trgm on productos using gin (nombre gin_trgm_ops);

-- ------------------------------------------------------------
-- 3. IMÁGENES de producto (galería ordenada)
-- ------------------------------------------------------------
create table producto_imagenes (
  id          uuid primary key default uuid_generate_v4(),
  producto_id uuid references productos(id) on delete cascade,
  url         text not null,                   -- Supabase Storage
  alt         text,
  orden       int default 0,
  es_portada  boolean default false
);
create index idx_imagenes_producto on producto_imagenes(producto_id);

-- ------------------------------------------------------------
-- 4. Vista de stock (compatibilidad con el front).
--    Con stock simple, "disponible" = productos.stock.
-- ------------------------------------------------------------
create or replace view v_stock_producto as
select id as producto_id, nombre, stock as disponible
from productos;

-- ------------------------------------------------------------
-- 5. USUARIOS ADMIN
--    Supabase Auth maneja credenciales/sesión. Esta tabla
--    extiende auth.users con rol/perfil del negocio.
-- ------------------------------------------------------------
create table perfiles_admin (
  id          uuid primary key references auth.users(id) on delete cascade,
  nombre      text,
  rol         text not null default 'staff',   -- owner | staff
  activo      boolean default true,
  created_at  timestamptz default now()
);

-- ------------------------------------------------------------
-- 6. CONFIGURACIÓN DE FINANZAS / REGLAS DE IA
--    Una sola fila editable desde el admin. El chatbot la lee
--    en cada request y la inyecta como contexto (sin tocar código).
-- ------------------------------------------------------------
create table config_finanzas (
  id                    int primary key default 1 check (id = 1), -- singleton
  -- Reglas de financiación
  tasa_interes_mensual  numeric(6,3) default 0,    -- % mensual (ej 8.5)
  planes_cuotas         int[] default '{3,6,9,12,18,24}',
  anticipo_minimo_pct   numeric(5,2) default 0,    -- % de anticipo
  requisitos_texto      text default 'Se financia presentando DNI o recibo de sueldo.',
  -- Reglas que el chatbot debe respetar (prompt de negocio, editable)
  reglas_ia             text default '',           -- el dueño escribe acá las políticas
  mensaje_bienvenida    text default '¡Hola! Soy el asesor virtual de RCM 📱 ¿Buscás un equipo o querés simular cuotas?',
  whatsapp_numero       text default '5493492562738', -- E.164 sin + (549 = móvil AR)
  whatsapp_mensaje      text default 'Hola RCM! Vengo de la web y quiero más info sobre',
  updated_at            timestamptz default now()
);
insert into config_finanzas (id) values (1) on conflict do nothing;

-- ------------------------------------------------------------
-- 7. LEADS / CONVERSACIONES del chatbot (para seguimiento)
-- ------------------------------------------------------------
create table conversaciones (
  id          uuid primary key default uuid_generate_v4(),
  session_id  text,                            -- cookie anónima
  nombre      text,
  telefono    text,
  presupuesto numeric(12,2),
  derivado_wsp boolean default false,
  created_at  timestamptz default now()
);

create table mensajes (
  id              uuid primary key default uuid_generate_v4(),
  conversacion_id uuid references conversaciones(id) on delete cascade,
  rol             text not null,               -- user | assistant
  contenido       text not null,
  created_at      timestamptz default now()
);

-- ------------------------------------------------------------
-- 8. PEDIDOS (Mercado Pago / tarjeta)
-- ------------------------------------------------------------
create table pedidos (
  id            uuid primary key default uuid_generate_v4(),
  producto_id   uuid references productos(id),
  cantidad      int default 1,
  monto_total   numeric(12,2) not null,
  estado        text not null default 'pendiente', -- pendiente|pagado|cancelado|rechazado
  mp_payment_id text,
  mp_status     text,
  comprador     jsonb,                          -- nombre, email, dni, tel
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);
create index idx_pedidos_estado on pedidos(estado);

-- ============================================================
--  RLS (Row Level Security) — seguridad del panel público/admin
-- ============================================================
alter table productos         enable row level security;
alter table producto_imagenes enable row level security;
alter table marcas            enable row level security;
alter table config_finanzas   enable row level security;
alter table pedidos           enable row level security;
alter table conversaciones    enable row level security;
alter table mensajes          enable row level security;

-- Público: SOLO lectura de catálogo activo
create policy "lectura publica productos"
  on productos for select using (activo = true);
create policy "lectura publica imagenes"
  on producto_imagenes for select using (true);
create policy "lectura publica marcas"
  on marcas for select using (true);
-- Público lee config (para WhatsApp/mensajes), pero NO reglas_ia sensibles:
-- exponé solo lo necesario vía una vista o columna whitelisted en el API.

-- Admin (autenticado y con perfil owner/staff): control total.
-- Helper: ¿el usuario actual es admin?
create or replace function es_admin() returns boolean language sql stable as $$
  select exists(
    select 1 from perfiles_admin
    where id = auth.uid() and activo = true
  );
$$;

create policy "admin total productos"   on productos        for all using (es_admin()) with check (es_admin());
create policy "admin total imagenes"    on producto_imagenes for all using (es_admin()) with check (es_admin());
create policy "admin total marcas"      on marcas           for all using (es_admin()) with check (es_admin());
create policy "admin total config"      on config_finanzas  for all using (es_admin()) with check (es_admin());
create policy "admin total pedidos"     on pedidos          for all using (es_admin()) with check (es_admin());

-- ============================================================
--  REALTIME: el front escucha cambios de stock en vivo.
--  Al editar productos.stock en el admin, la web se actualiza sola.
-- ============================================================
alter publication supabase_realtime add table productos;
