'use client';

import { useState, useTransition } from 'react';
import { actualizarStock } from '@/lib/actions';
import { formatARS } from '@/lib/financiacion';
import type { Producto } from '@/lib/data';

// El stock vive en productos.stock; actualizarStock recibe el id del producto.
export default function StockRow({ p, onEditar }: { p: Producto; onEditar: () => void }) {
  const [stock, setStock] = useState(p.stock);
  const [guardado, setGuardado] = useState(false);
  const [pending, start] = useTransition();
  const escaso = stock > 0 && stock < 3;

  function guardar(valor: number) {
    setStock(valor);
    start(async () => {
      await actualizarStock(p.id, valor);
      setGuardado(true);
      setTimeout(() => setGuardado(false), 1500);
    });
  }

  return (
    <tr className="border-b border-white/5 bg-[var(--rcm-card)]">
      <td className="px-4 py-3">
        <p className="font-semibold text-white">{p.nombre}</p>
        <p className="text-xs text-[var(--rcm-text-muted)]">{p.marca} · {p.categoria}</p>
      </td>
      <td className="px-4 py-3 text-white">{formatARS(p.precio)}</td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <button onClick={() => guardar(Math.max(0, stock - 1))} className="h-7 w-7 rounded-lg bg-white/10 text-white hover:bg-white/20">−</button>
          <input
            type="number" min={0} value={stock}
            onChange={(e) => setStock(Number(e.target.value))}
            onBlur={(e) => guardar(Number(e.target.value))}
            className={`w-16 rounded-lg bg-[var(--rcm-graphite)] px-2 py-1 text-center text-sm font-bold ${escaso ? 'text-[var(--rcm-urgencia)]' : 'text-white'}`}
          />
          <button onClick={() => guardar(stock + 1)} className="h-7 w-7 rounded-lg bg-white/10 text-white hover:bg-white/20">+</button>
        </div>
      </td>
      <td className="px-4 py-3 text-right">
        <div className="flex items-center justify-end gap-3">
          <span className="text-xs">
            {pending ? <span className="text-[var(--rcm-text-muted)]">guardando…</span>
              : guardado ? <span className="text-[var(--rcm-whatsapp)]">✓ guardado</span>
              : escaso ? <span className="text-[var(--rcm-urgencia)]">bajo stock</span>
              : <span className="text-[var(--rcm-text-muted)]">ok</span>}
          </span>
          <button
            onClick={onEditar}
            className="rounded-lg border border-[var(--rcm-magenta)]/50 px-3 py-1.5 text-xs font-semibold text-[var(--rcm-magenta-soft)] hover:bg-[var(--rcm-magenta)]/10"
          >
            Editar
          </button>
        </div>
      </td>
    </tr>
  );
}
