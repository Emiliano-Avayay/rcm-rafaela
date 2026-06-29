'use server';

// ============================================================
//  Server Actions del admin (escriben en Supabase con sesión).
//  Requieren Supabase configurado + usuario admin (RLS es_admin).
// ============================================================

import { revalidatePath } from 'next/cache';
import { createServerClient } from '@/lib/supabase/server';

const SUPABASE_OK = () => !!process.env.NEXT_PUBLIC_SUPABASE_URL;

export async function actualizarStock(productoId: string, nuevoStock: number) {
  if (!SUPABASE_OK()) return { ok: false, error: 'Configurá Supabase para editar stock.' };
  const supabase = await createServerClient();
  const { error } = await supabase
    .from('productos')
    .update({ stock: Math.max(0, nuevoStock), updated_at: new Date().toISOString() })
    .eq('id', productoId);
  if (error) return { ok: false, error: error.message };
  revalidatePath('/admin/productos');
  revalidatePath('/');
  return { ok: true };
}

export async function guardarProducto(form: {
  id?: string; nombre: string; slug: string; descripcion: string;
  precio: number; stock: number; categoria: string;
  financiado: boolean; plan_canje: boolean; destacado: boolean;
}) {
  if (!SUPABASE_OK()) return { ok: false, error: 'Configurá Supabase para guardar.' };
  const supabase = await createServerClient();
  const { id, ...campos } = form;
  const payload = { ...campos, updated_at: new Date().toISOString() };
  const { error } = id
    ? await supabase.from('productos').update(payload).eq('id', id)
    : await supabase.from('productos').insert({ ...payload, activo: true });
  if (error) return { ok: false, error: error.message };
  revalidatePath('/admin/productos');
  revalidatePath('/');
  return { ok: true };
}

export async function eliminarProducto(id: string) {
  if (!SUPABASE_OK()) return { ok: false, error: 'Configurá Supabase.' };
  const supabase = await createServerClient();
  // Soft-delete: no rompe pedidos históricos.
  const { error } = await supabase.from('productos').update({ activo: false }).eq('id', id);
  if (error) return { ok: false, error: error.message };
  revalidatePath('/admin/productos');
  revalidatePath('/');
  return { ok: true };
}

export async function guardarConfigFinanzas(form: {
  tasa_interes_mensual: number; anticipo_minimo_pct: number;
  requisitos_texto: string; reglas_ia: string;
  whatsapp_numero: string; whatsapp_mensaje: string;
}) {
  if (!SUPABASE_OK()) return { ok: false, error: 'Configurá Supabase para guardar las reglas.' };
  const supabase = await createServerClient();
  const { error } = await supabase
    .from('config_finanzas')
    .update({ ...form, updated_at: new Date().toISOString() })
    .eq('id', 1);
  if (error) return { ok: false, error: error.message };
  revalidatePath('/'); // el chatbot leerá las nuevas reglas al instante
  return { ok: true };
}
