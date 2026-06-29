import CatalogoGrid from '@/components/public/CatalogoGrid';
import { getProductos, getConfig } from '@/lib/data';

export const revalidate = 60;

export default async function CatalogoPage({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string; q?: string }>;
}) {
  const { cat, q } = await searchParams;
  const [todos, config] = await Promise.all([getProductos(), getConfig()]);

  let productos = todos;
  if (cat) productos = productos.filter((p) => p.categoria === cat);
  if (q) productos = productos.filter((p) => p.nombre.toLowerCase().includes(q.toLowerCase()));

  const whatsapp = { numero: config.whatsapp_numero, mensaje: config.whatsapp_mensaje };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-[var(--font-display)] text-3xl font-extrabold text-white">
        {cat === 'accesorio' ? 'Accesorios' : cat === 'servicio' ? 'Servicio técnico' : 'Catálogo de celulares'}
      </h1>
      <p className="mb-8 mt-1 text-sm text-[var(--rcm-text-muted)]">{productos.length} productos · stock real actualizado</p>
      <CatalogoGrid productos={productos} config={config} whatsapp={whatsapp} />
    </div>
  );
}
