'use client';

import { useState } from 'react';
import { simularPlanes, formatARS, type ConfigFinanzas } from '@/lib/financiacion';

export default function SimuladorCuotas({
  precio,
  config,
  whatsappHref,
}: {
  precio: number;
  config: ConfigFinanzas;
  whatsappHref: string;
}) {
  const planes = simularPlanes(precio, config);
  const [sel, setSel] = useState(planes.find((p) => p.cuotas === 12) ?? planes[0]);

  return (
    <div className="rounded-2xl bg-[var(--rcm-card)] p-5 ring-1 ring-white/5">
      <h3 className="font-[var(--font-display)] text-lg font-extrabold text-white">Simulá tus cuotas</h3>
      <p className="mt-1 text-xs text-[var(--rcm-text-muted)]">{config.tasa_interes_mensual > 0 ? `Tasa ${config.tasa_interes_mensual}% mensual` : 'Cuotas sin interés'} · valores aproximados</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {planes.map((p) => (
          <button
            key={p.cuotas}
            onClick={() => setSel(p)}
            className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
              sel.cuotas === p.cuotas
                ? 'bg-[var(--rcm-magenta)] text-white'
                : 'border border-white/10 text-[var(--rcm-text-muted)] hover:border-[var(--rcm-magenta)]/50'
            }`}
          >
            {p.cuotas}x
          </button>
        ))}
      </div>

      <div className="mt-5">
        <p className="text-sm text-[var(--rcm-text-muted)]">{sel.cuotas} cuotas fijas de</p>
        <p className="text-3xl font-extrabold text-[var(--rcm-magenta)]">{formatARS(sel.valorCuota)}</p>
        <p className="mt-1 text-xs text-[var(--rcm-text-muted)]">Total financiado: {formatARS(sel.total)}</p>
      </div>

      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 block rounded-xl bg-[var(--rcm-whatsapp)] py-3 text-center font-bold text-white transition hover:brightness-95"
      >
        Reservar por WhatsApp
      </a>
    </div>
  );
}
