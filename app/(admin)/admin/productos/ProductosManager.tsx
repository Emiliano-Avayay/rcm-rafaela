'use client';

import { useState } from 'react';
import StockRow from './StockRow';
import ProductoModal from './ProductoModal';
import type { Producto } from '@/lib/data';

export default function ProductosManager({ productos, demo }: { productos: Producto[]; demo: boolean }) {
  // null cerrado · 'nuevo' crear · Producto editar
  const [modal, setModal] = useState<Producto | 'nuevo' | null>(null);

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-[var(--font-display)] text-2xl font-extrabold text-white">Productos y stock</h1>
          <p className="mt-1 text-sm text-[var(--rcm-text-muted)]">Editá stock con +/−, o tocá un producto para cambiar nombre, precio y descripción.</p>
        </div>
        <button
          onClick={() => setModal('nuevo')}
          className="rounded-xl bg-[var(--rcm-magenta)] px-4 py-2.5 text-sm font-bold text-white hover:bg-[var(--rcm-magenta-soft)]"
        >
          + Nuevo producto
        </button>
      </div>

      {demo && (
        <p className="mt-4 rounded-xl bg-[var(--rcm-magenta)]/10 p-3 text-xs text-[var(--rcm-magenta-soft)]">
          Modo demo: los cambios no se guardan. Conectá Supabase (ver SUPABASE-SETUP.md) para editar de verdad.
        </p>
      )}

      <div className="mt-6 overflow-hidden rounded-2xl ring-1 ring-white/5">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[var(--rcm-graphite)] text-left text-xs uppercase text-[var(--rcm-text-muted)]">
              <th className="px-4 py-3 font-semibold">Producto</th>
              <th className="px-4 py-3 font-semibold">Precio</th>
              <th className="px-4 py-3 font-semibold">Stock</th>
              <th className="px-4 py-3 text-right font-semibold">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {productos.map((p) => (
              <StockRow key={p.id} p={p} onEditar={() => setModal(p)} />
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <ProductoModal
          producto={modal === 'nuevo' ? null : modal}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
