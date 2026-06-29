import Link from 'next/link';
import { getProductos } from '@/lib/data';
import { formatARS } from '@/lib/financiacion';

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
  const productos = await getProductos();
  const celulares = productos.filter((p) => p.categoria === 'celular');
  const sinStock = productos.filter((p) => p.stock <= 0).length;
  const bajoStock = productos.filter((p) => p.stock > 0 && p.stock < 3);
  const valorInventario = productos.reduce((acc, p) => acc + p.precio * p.stock, 0);

  return (
    <div>
      <h1 className="font-[var(--font-display)] text-2xl font-extrabold text-white">Dashboard</h1>
      <p className="mt-1 text-sm text-[var(--rcm-text-muted)]">Resumen de tu negocio en tiempo real.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Productos activos" valor={productos.length} />
        <Stat label="Celulares en catálogo" valor={celulares.length} />
        <Stat label="Bajo stock (<3)" valor={bajoStock.length} alerta={bajoStock.length > 0} />
        <Stat label="Sin stock" valor={sinStock} alerta={sinStock > 0} />
      </div>

      <div className="mt-4 rounded-2xl bg-[var(--rcm-card)] p-5 ring-1 ring-white/5">
        <p className="text-sm text-[var(--rcm-text-muted)]">Valor estimado del inventario</p>
        <p className="mt-1 text-3xl font-extrabold text-[var(--rcm-magenta)]">{formatARS(valorInventario)}</p>
      </div>

      {bajoStock.length > 0 && (
        <div className="mt-6">
          <h2 className="mb-3 font-[var(--font-display)] text-lg font-extrabold text-white">⚠ Equipos por reponer</h2>
          <div className="overflow-hidden rounded-2xl ring-1 ring-white/5">
            <table className="w-full text-sm">
              <tbody>
                {bajoStock.map((p) => (
                  <tr key={p.id} className="border-b border-white/5 bg-[var(--rcm-card)]">
                    <td className="px-4 py-3 text-white">{p.nombre}</td>
                    <td className="px-4 py-3 text-[var(--rcm-urgencia)]">{p.stock} u.</td>
                    <td className="px-4 py-3 text-right">
                      <Link href="/admin/productos" className="text-[var(--rcm-magenta-soft)] hover:text-[var(--rcm-magenta)]">Editar stock →</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, valor, alerta }: { label: string; valor: number; alerta?: boolean }) {
  return (
    <div className="rounded-2xl bg-[var(--rcm-card)] p-5 ring-1 ring-white/5">
      <p className="text-xs text-[var(--rcm-text-muted)]">{label}</p>
      <p className={`mt-1 text-3xl font-extrabold ${alerta ? 'text-[var(--rcm-urgencia)]' : 'text-white'}`}>{valor}</p>
    </div>
  );
}
