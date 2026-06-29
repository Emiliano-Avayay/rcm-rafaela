'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

const NAV = [
  { href: '/admin', label: 'Dashboard', icon: '▦' },
  { href: '/admin/productos', label: 'Productos y stock', icon: '📱' },
  { href: '/admin/finanzas', label: 'Finanzas e IA', icon: '⚙' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  // El login va sin shell (pantalla completa).
  if (pathname === '/admin/login') return <>{children}</>;

  async function salir() {
    if (process.env.NEXT_PUBLIC_SUPABASE_URL) await createClient().auth.signOut();
    router.push('/admin/login');
  }

  return (
    <div className="flex min-h-screen bg-[var(--rcm-black)]">
      <aside className="flex w-60 flex-col border-r border-white/5 bg-[var(--rcm-graphite)] p-4">
        <div className="mb-8 flex items-center gap-2 px-2">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-[var(--rcm-magenta)] text-sm font-extrabold text-white">RCM</span>
          <span className="font-[var(--font-display)] font-extrabold text-white">Gestión</span>
        </div>
        <nav className="flex-1 space-y-1">
          {NAV.map((n) => {
            const activo = pathname === n.href;
            return (
              <Link key={n.href} href={n.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                  activo ? 'bg-[var(--rcm-magenta)] text-white' : 'text-[var(--rcm-text-muted)] hover:bg-white/5 hover:text-white'
                }`}>
                <span>{n.icon}</span> {n.label}
              </Link>
            );
          })}
        </nav>
        <button onClick={salir} className="mt-4 rounded-xl border border-white/10 px-3 py-2 text-sm text-[var(--rcm-text-muted)] hover:text-white">
          Cerrar sesión
        </button>
        <Link href="/" className="mt-2 text-center text-xs text-[var(--rcm-text-muted)] hover:text-white">Ver sitio público →</Link>
      </aside>
      <main className="flex-1 overflow-auto p-8">{children}</main>
    </div>
  );
}
