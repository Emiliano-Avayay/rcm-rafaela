// ============================================================
//  Capa de datos del catálogo.
//  Si Supabase está configurado (env vars), lee de la base real.
//  Si NO, cae a datos DEMO para que la web arranque y se vea
//  funcionando de inmediato (modo vidriera).
// ============================================================

import type { ConfigFinanzas } from './financiacion';

export interface Producto {
  id: string;
  slug: string;
  nombre: string;
  marca: string;
  precio: number;
  imagen: string;
  stock: number;
  categoria: 'celular' | 'accesorio' | 'servicio';
  financiado: boolean;
  planCanje: boolean;
  destacado: boolean;
  descripcion: string;
}

const SUPABASE_OK =
  !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// ---- Datos DEMO (se reemplazan al conectar Supabase) ----
const img = (txt: string) =>
  `https://placehold.co/600x600/15171D/EC008C/png?text=${encodeURIComponent(txt)}`;

export const DEMO_PRODUCTOS: Producto[] = [
  { id: '1', slug: 'iphone-15-pro-max-256gb', nombre: 'iPhone 15 Pro Max 256GB', marca: 'Apple', precio: 1850000, imagen: img('iPhone 15\\nPro Max'), stock: 2, categoria: 'celular', financiado: true, planCanje: true, destacado: true, descripcion: 'Titanio. Chip A17 Pro. Cámara 48MP. Sellado con garantía.' },
  { id: '2', slug: 'samsung-galaxy-s24-256gb', nombre: 'Samsung Galaxy S24 256GB', marca: 'Samsung', precio: 1290000, imagen: img('Galaxy\\nS24'), stock: 6, categoria: 'celular', financiado: true, planCanje: true, destacado: true, descripcion: 'Galaxy AI. Pantalla Dynamic AMOLED 2X. Snapdragon 8 Gen 3.' },
  { id: '3', slug: 'xiaomi-redmi-note-13-128gb', nombre: 'Xiaomi Redmi Note 13 128GB', marca: 'Xiaomi', precio: 540000, imagen: img('Redmi\\nNote 13'), stock: 1, categoria: 'celular', financiado: true, planCanje: false, destacado: true, descripcion: 'Cámara 108MP. Carga rápida 67W. Pantalla AMOLED 120Hz.' },
  { id: '4', slug: 'iphone-13-128gb', nombre: 'iPhone 13 128GB', marca: 'Apple', precio: 890000, imagen: img('iPhone 13'), stock: 4, categoria: 'celular', financiado: true, planCanje: true, destacado: false, descripcion: 'Chip A15 Bionic. Cámara dual. Batería para todo el día.' },
  { id: '5', slug: 'motorola-edge-50-256gb', nombre: 'Motorola Edge 50 256GB', marca: 'Motorola', precio: 720000, imagen: img('Edge 50'), stock: 8, categoria: 'celular', financiado: true, planCanje: false, destacado: false, descripcion: 'Pantalla pOLED 144Hz. Cámara 50MP con OIS.' },
  { id: '6', slug: 'samsung-galaxy-a55-128gb', nombre: 'Samsung Galaxy A55 128GB', marca: 'Samsung', precio: 610000, imagen: img('Galaxy\\nA55'), stock: 2, categoria: 'celular', financiado: true, planCanje: true, destacado: false, descripcion: 'Cuerpo de metal. Cámara 50MP. 5G.' },
  { id: '7', slug: 'cargador-usb-c-20w', nombre: 'Cargador USB-C 20W', marca: 'Apple', precio: 28000, imagen: img('Cargador\\n20W'), stock: 25, categoria: 'accesorio', financiado: false, planCanje: false, destacado: false, descripcion: 'Carga rápida original.' },
  { id: '8', slug: 'service-cambio-pantalla', nombre: 'Cambio de pantalla (Service)', marca: 'RCM', precio: 95000, imagen: img('Service\\nPantalla'), stock: 99, categoria: 'servicio', financiado: false, planCanje: false, destacado: false, descripcion: 'Servicio técnico con repuestos de calidad y garantía.' },
];

export const DEMO_CONFIG: ConfigFinanzas & {
  requisitos_texto: string; reglas_ia: string; whatsapp_numero: string; whatsapp_mensaje: string;
} = {
  tasa_interes_mensual: 0,        // demo: cuotas sin interés
  planes_cuotas: [3, 6, 9, 12, 18, 24],
  anticipo_minimo_pct: 0,
  requisitos_texto: 'Se financia presentando DNI o recibo de sueldo. Cuotas fijas en pesos.',
  reglas_ia: 'Priorizá iPhone y Samsung. Ofrecé plan canje si el cliente tiene un equipo usado. Siempre cerrá derivando al WhatsApp humano.',
  whatsapp_numero: '5493492562738',
  whatsapp_mensaje: 'Hola RCM! Vengo de la web y quiero info sobre',
};

// ---- API pública de la capa de datos ----

export async function getProductos(): Promise<Producto[]> {
  if (!SUPABASE_OK) return DEMO_PRODUCTOS;
  const { createServiceClient } = await import('./supabase/server');
  const supabase = createServiceClient();
  const { data } = await supabase
    .from('productos')
    .select('id, slug, nombre, precio, stock, categoria, financiado, plan_canje, destacado, descripcion, marcas(nombre), producto_imagenes(url, es_portada)')
    .eq('activo', true);
  return (data ?? []).map(mapProducto);
}

export async function getProducto(slug: string): Promise<Producto | null> {
  if (!SUPABASE_OK) return DEMO_PRODUCTOS.find((p) => p.slug === slug) ?? null;
  const { createServiceClient } = await import('./supabase/server');
  const supabase = createServiceClient();
  const { data } = await supabase
    .from('productos')
    .select('id, slug, nombre, precio, stock, categoria, financiado, plan_canje, destacado, descripcion, marcas(nombre), producto_imagenes(url, es_portada)')
    .eq('slug', slug)
    .eq('activo', true)
    .single();
  return data ? mapProducto(data) : null;
}

export async function getConfig() {
  if (!SUPABASE_OK) return DEMO_CONFIG;
  const { createServiceClient } = await import('./supabase/server');
  const supabase = createServiceClient();
  const { data } = await supabase.from('config_finanzas').select('*').eq('id', 1).single();
  return data ?? DEMO_CONFIG;
}

function mapProducto(row: any): Producto {
  const portada = row.producto_imagenes?.find((i: any) => i.es_portada) ?? row.producto_imagenes?.[0];
  return {
    id: row.id,
    slug: row.slug,
    nombre: row.nombre,
    marca: row.marcas?.nombre ?? '',
    precio: row.precio,
    imagen: portada?.url ?? img(row.nombre),
    stock: row.stock ?? 0,
    categoria: row.categoria,
    financiado: row.financiado,
    planCanje: row.plan_canje,
    destacado: row.destacado,
    descripcion: row.descripcion ?? '',
  };
}
