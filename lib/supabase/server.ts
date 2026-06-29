// Clientes Supabase del lado servidor.
//  - createServerClient: respeta la sesión (cookies) para el admin.
//  - createServiceClient: service_role, SOLO en server (API chat/checkout).
import { createServerClient as _createServerClient } from '@supabase/ssr';
import { createClient as _createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';

export async function createServerClient() {
  const cookieStore = await cookies();
  return _createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (list: { name: string; value: string; options?: Record<string, unknown> }[]) =>
          list.forEach(({ name, value, options }) => cookieStore.set(name, value, options)),
      },
    }
  );
}

// ⚠️ service_role bypassa RLS. Nunca exponer al cliente.
export function createServiceClient() {
  return _createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  );
}
