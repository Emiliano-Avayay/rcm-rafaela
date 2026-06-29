'use client';

import { useState, useTransition } from 'react';
import { guardarConfigFinanzas } from '@/lib/actions';

export default function FinanzasForm({ inicial }: { inicial: any }) {
  const [f, setF] = useState({
    tasa_interes_mensual: inicial.tasa_interes_mensual ?? 0,
    anticipo_minimo_pct: inicial.anticipo_minimo_pct ?? 0,
    requisitos_texto: inicial.requisitos_texto ?? '',
    reglas_ia: inicial.reglas_ia ?? '',
    whatsapp_numero: inicial.whatsapp_numero ?? '',
    whatsapp_mensaje: inicial.whatsapp_mensaje ?? '',
  });
  const [msg, setMsg] = useState('');
  const [pending, start] = useTransition();
  const set = (k: string, v: any) => setF((p) => ({ ...p, [k]: v }));

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      const r = await guardarConfigFinanzas({
        ...f,
        tasa_interes_mensual: Number(f.tasa_interes_mensual),
        anticipo_minimo_pct: Number(f.anticipo_minimo_pct),
      });
      setMsg(r.ok ? '✓ Guardado. El chatbot ya usa estas reglas.' : r.error ?? 'Error');
      setTimeout(() => setMsg(''), 3000);
    });
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 max-w-2xl space-y-6">
      <Card titulo="Tasas y financiación">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Tasa de interés mensual (%)">
            <input type="number" step="0.1" value={f.tasa_interes_mensual} onChange={(e) => set('tasa_interes_mensual', e.target.value)} className={input} />
          </Field>
          <Field label="Anticipo mínimo (%)">
            <input type="number" step="1" value={f.anticipo_minimo_pct} onChange={(e) => set('anticipo_minimo_pct', e.target.value)} className={input} />
          </Field>
        </div>
        <Field label="Requisitos (lo que el bot le dice al cliente)">
          <textarea rows={2} value={f.requisitos_texto} onChange={(e) => set('requisitos_texto', e.target.value)} className={input} />
        </Field>
      </Card>

      <Card titulo="Reglas del asesor IA" sub="El chatbot absorbe este texto al instante, sin tocar código.">
        <textarea rows={5} value={f.reglas_ia} onChange={(e) => set('reglas_ia', e.target.value)}
          placeholder="Ej: Priorizá iPhone y Samsung. Ofrecé plan canje. No des precios fuera de catálogo. Cerrá siempre derivando a WhatsApp."
          className={input} />
      </Card>

      <Card titulo="WhatsApp">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Número (formato 549...)">
            <input value={f.whatsapp_numero} onChange={(e) => set('whatsapp_numero', e.target.value)} className={input} />
          </Field>
          <Field label="Mensaje predeterminado">
            <input value={f.whatsapp_mensaje} onChange={(e) => set('whatsapp_mensaje', e.target.value)} className={input} />
          </Field>
        </div>
      </Card>

      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className="rounded-xl bg-[var(--rcm-magenta)] px-6 py-2.5 font-bold text-white hover:bg-[var(--rcm-magenta-soft)] disabled:opacity-50">
          {pending ? 'Guardando…' : 'Guardar cambios'}
        </button>
        {msg && <span className="text-sm text-[var(--rcm-whatsapp)]">{msg}</span>}
      </div>
    </form>
  );
}

const input = 'w-full rounded-xl bg-[var(--rcm-graphite)] px-3 py-2.5 text-sm text-white outline-none focus:ring-1 focus:ring-[var(--rcm-magenta)]';

function Card({ titulo, sub, children }: { titulo: string; sub?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-[var(--rcm-card)] p-5 ring-1 ring-white/5">
      <h2 className="font-[var(--font-display)] font-extrabold text-white">{titulo}</h2>
      {sub && <p className="mb-3 mt-0.5 text-xs text-[var(--rcm-text-muted)]">{sub}</p>}
      <div className="mt-3 space-y-4">{children}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-[var(--rcm-text-muted)]">{label}</span>
      {children}
    </label>
  );
}
