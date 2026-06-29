import FinanzasForm from './FinanzasForm';
import { getConfig } from '@/lib/data';

export const dynamic = 'force-dynamic';

export default async function FinanzasAdmin() {
  const config = await getConfig();
  const demo = !process.env.NEXT_PUBLIC_SUPABASE_URL;

  return (
    <div>
      <h1 className="font-[var(--font-display)] text-2xl font-extrabold text-white">Finanzas e IA</h1>
      <p className="mt-1 text-sm text-[var(--rcm-text-muted)]">Actualizá tasas, requisitos y las reglas del asesor virtual. El chatbot las usa al instante.</p>
      {demo && (
        <p className="mt-4 max-w-2xl rounded-xl bg-[var(--rcm-magenta)]/10 p-3 text-xs text-[var(--rcm-magenta-soft)]">
          Modo demo: para guardar de verdad, conectá Supabase con un usuario admin.
        </p>
      )}
      <FinanzasForm inicial={config} />
    </div>
  );
}
