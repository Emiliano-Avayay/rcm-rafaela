import { type NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';

// Refresca la sesión de Supabase y protege /admin.
export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  // Sin Supabase configurado: dejar pasar (modo demo).
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return response;

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list: { name: string; value: string; options?: Record<string, unknown> }[]) => {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname;

  // Protege todo /admin excepto /admin/login
  if (path.startsWith('/admin') && !path.startsWith('/admin/login') && !user) {
    return NextResponse.redirect(new URL('/admin/login', request.url));
  }
  return response;
}

export const config = {
  matcher: ['/admin/:path*'],
};
