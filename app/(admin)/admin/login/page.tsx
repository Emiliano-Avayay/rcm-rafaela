'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const supabaseOff = !process.env.NEXT_PUBLIC_SUPABASE_URL;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(''); setCargando(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setCargando(false);
    if (error) return setError('Email o contraseña incorrectos.');
    router.push('/admin');
    router.refresh();
  }

  return (
    <div className="grid min-h-screen place-items-center bg-[var(--rcm-black)] px-4">
      <div className="w-full max-w-sm rounded-2xl bg-[var(--rcm-card)] p-7 ring-1 ring-white/5 rcm-glow">
        <div className="mb-6 flex items-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-[var(--rcm-magenta)] font-extrabold text-white">RCM</span>
          <span className="font-[var(--font-display)] text-lg font-extrabold text-white">Panel de gestión</span>
        </div>

        {supabaseOff && (
          <p className="mb-4 rounded-lg bg-[var(--rcm-magenta)]/10 p-3 text-xs text-[var(--rcm-magenta-soft)]">
            Modo demo: configurá Supabase (env vars) y creá un usuario admin para habilitar el login real.
          </p>
        )}

        <form onSubmit={onSubmit} className="space-y-3">
          <input type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl bg-[var(--rcm-graphite)] px-3 py-2.5 text-sm text-white outline-none focus:ring-1 focus:ring-[var(--rcm-magenta)]" />
          <input type="password" required placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl bg-[var(--rcm-graphite)] px-3 py-2.5 text-sm text-white outline-none focus:ring-1 focus:ring-[var(--rcm-magenta)]" />
          {error && <p className="text-xs text-[var(--rcm-urgencia)]">{error}</p>}
          <button type="submit" disabled={cargando}
            className="w-full rounded-xl bg-[var(--rcm-magenta)] py-2.5 font-bold text-white transition hover:bg-[var(--rcm-magenta-soft)] disabled:opacity-50">
            {cargando ? 'Ingresando…' : 'Ingresar'}
          </button>
        </form>
      </div>
    </div>
  );
}
