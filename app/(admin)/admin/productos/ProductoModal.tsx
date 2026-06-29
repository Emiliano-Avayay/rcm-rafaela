'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { guardarProducto, eliminarProducto } from '@/lib/actions';
import type { Producto } from '@/lib/data';

const slugify = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

interface Props {
  producto: Producto | null; // null = nuevo producto
  onClose: () => void;
}

export default function ProductoModal({ producto, onClose }: Props) {
  const router = useRouter();
  const esNuevo = !producto;
  const [f, setF] = useState({
    nombre: producto?.nombre ?? '',
    precio: producto?.precio ?? 0,
    stock: producto?.stock ?? 0,
    descripcion: producto?.descripcion ?? '',
    categoria: producto?.categoria ?? 'celular',
    financiado: producto?.financiado ?? true,
    plan_canje: producto?.planCanje ?? false,
    destacado: producto?.destacado ?? false,
  });
  const [error, setError] = useState('');
  const [pending, start] = useTransition();
  const set = (k: string, v: any) => setF((p) => ({ ...p, [k]: v }));

  function guardar(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    start(async () => {
      const r = await guardarProducto({
        id: producto?.id,
        nombre: f.nombre,
        slug: slugify(f.nombre),
        descripcion: f.descripcion,
        precio: Number(f.precio),
        stock: Number(f.stock),
        categoria: f.categoria,
        financiado: f.financiado,
        plan_canje: f.plan_canje,
        destacado: f.destacado,
      });
      if (!r.ok) return setError(r.error ?? 'Error al guardar');
      router.refresh();
      onClose();
    });
  }

  function borrar() {
    if (!producto || !confirm(`¿Eliminar "${producto.nombre}" del catálogo?`)) return;
    start(async () => {
      const r = await eliminarProducto(producto.id);
      if (!r.ok) return setError(r.error ?? 'Error al eliminar');
      router.refresh();
      onClose();
    });
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4" onClick={onClose}>
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={guardar}
        className="w-full max-w-lg rounded-2xl bg-[var(--rcm-card)] p-6 ring-1 ring-white/10 rcm-glow"
      >
        <h2 className="font-[var(--font-display)] text-xl font-extrabold text-white">
          {esNuevo ? 'Nuevo producto' : 'Editar producto'}
        </h2>

        <div className="mt-5 space-y-4">
          <Field label="Nombre">
            <input required value={f.nombre} onChange={(e) => set('nombre', e.target.value)} className={input} placeholder="iPhone 15 Pro Max 256GB" />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Precio (ARS)">
              <input type="number" min={0} required value={f.precio} onChange={(e) => set('precio', e.target.value)} className={input} />
            </Field>
            <Field label="Stock">
              <input type="number" min={0} required value={f.stock} onChange={(e) => set('stock', e.target.value)} className={input} />
            </Field>
          </div>

          <Field label="Categoría">
            <select value={f.categoria} onChange={(e) => set('categoria', e.target.value)} className={input}>
              <option value="celular">Celular</option>
              <option value="accesorio">Accesorio</option>
              <option value="servicio">Servicio técnico</option>
            </select>
          </Field>

          <Field label="Descripción">
            <textarea rows={3} value={f.descripcion} onChange={(e) => set('descripcion', e.target.value)} className={input} placeholder="Specs, condición, garantía…" />
          </Field>

          <div className="flex flex-wrap gap-4 pt-1">
            <Check label="100% financiado" checked={f.financiado} onChange={(v) => set('financiado', v)} />
            <Check label="Plan canje" checked={f.plan_canje} onChange={(v) => set('plan_canje', v)} />
            <Check label="Destacado (aparece en inicio)" checked={f.destacado} onChange={(v) => set('destacado', v)} />
          </div>

          {error && <p className="text-sm text-[var(--rcm-urgencia)]">{error}</p>}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          {!esNuevo ? (
            <button type="button" onClick={borrar} disabled={pending} className="text-sm font-semibold text-[var(--rcm-urgencia)] hover:underline disabled:opacity-50">
              Eliminar
            </button>
          ) : <span />}
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="rounded-xl border border-white/10 px-4 py-2 text-sm text-[var(--rcm-text-muted)] hover:text-white">
              Cancelar
            </button>
            <button type="submit" disabled={pending} className="rounded-xl bg-[var(--rcm-magenta)] px-6 py-2 text-sm font-bold text-white hover:bg-[var(--rcm-magenta-soft)] disabled:opacity-50">
              {pending ? 'Guardando…' : 'Guardar'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

const input = 'w-full rounded-xl bg-[var(--rcm-graphite)] px-3 py-2.5 text-sm text-white outline-none focus:ring-1 focus:ring-[var(--rcm-magenta)]';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-[var(--rcm-text-muted)]">{label}</span>
      {children}
    </label>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm text-white">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-[var(--rcm-magenta)]" />
      {label}
    </label>
  );
}
