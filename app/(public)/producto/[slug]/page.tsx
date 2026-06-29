import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import SimuladorCuotas from '@/components/public/SimuladorCuotas';
import { getProducto, getProductos, getConfig } from '@/lib/data';
import { formatARS } from '@/lib/financiacion';

export const revalidate = 60;

export async function generateStaticParams() {
  const productos = await getProductos();
  return productos.map((p) => ({ slug: p.slug }));
}

export default async function ProductoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [producto, config] = await Promise.all([getProducto(slug), getConfig()]);
  if (!producto) notFound();

  const escaso = producto.stock > 0 && producto.stock < 3;
  const agotado = producto.stock <= 0;
  const wspHref = `https://wa.me/${config.whatsapp_numero}?text=${encodeURIComponent(`${config.whatsapp_mensaje} ${producto.nombre} (${formatARS(producto.precio)})`)}`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link href="/catalogo" className="text-sm text-[var(--rcm-text-muted)] hover:text-white">← Volver al catálogo</Link>

      <div className="mt-6 grid gap-8 md:grid-cols-2">
        {/* Imagen */}
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-[var(--rcm-graphite)]">
          <Image src={producto.imagen} alt={producto.nombre} fill priority sizes="(max-width:768px) 100vw, 50vw" className="object-contain p-8" />
          <div className="absolute left-4 top-4 flex gap-2">
            {producto.financiado && <span className="rounded-full bg-[var(--rcm-magenta)] px-3 py-1 text-xs font-bold text-white">100% financiado</span>}
            {producto.planCanje && <span className="rounded-full border border-[var(--rcm-magenta)]/70 bg-black/40 px-3 py-1 text-xs font-bold text-[var(--rcm-magenta-soft)]">Plan canje</span>}
          </div>
        </div>

        {/* Info */}
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-[var(--rcm-magenta-soft)]">{producto.marca}</p>
          <h1 className="mt-1 font-[var(--font-display)] text-3xl font-extrabold text-white md:text-4xl">{producto.nombre}</h1>
          <p className="mt-3 text-[var(--rcm-text-muted)]">{producto.descripcion}</p>

          <p className="mt-6 text-4xl font-extrabold text-white">{formatARS(producto.precio)}</p>

          <p className={`mt-2 text-sm font-semibold ${escaso ? 'text-[var(--rcm-urgencia)]' : 'text-[var(--rcm-text-muted)]'}`}>
            {agotado ? 'Sin stock — consultá próximo ingreso' : escaso ? `🔥 ¡Solo ${producto.stock} ${producto.stock === 1 ? 'unidad' : 'unidades'} disponibles!` : `Stock disponible (${producto.stock})`}
          </p>

          <div className="mt-6">
            <SimuladorCuotas precio={producto.precio} config={config} whatsappHref={wspHref} />
          </div>
        </div>
      </div>
    </div>
  );
}
