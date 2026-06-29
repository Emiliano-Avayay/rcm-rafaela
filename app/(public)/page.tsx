import Link from 'next/link';
import Hero from '@/components/public/Hero';
import CatalogoGrid from '@/components/public/CatalogoGrid';
import { getProductos, getConfig } from '@/lib/data';

export const revalidate = 60; // ISR: HTML cacheado, se regenera cada 60s

export default async function HomePage() {
  const [productos, config] = await Promise.all([getProductos(), getConfig()]);
  const destacados = productos.filter((p) => p.destacado).slice(0, 8);
  const whatsapp = { numero: config.whatsapp_numero, mensaje: config.whatsapp_mensaje };
  const wspHref = `https://wa.me/${whatsapp.numero}?text=${encodeURIComponent(whatsapp.mensaje + ' financiación')}`;

  return (
    <>
      <Hero whatsappHref={wspHref} />

      {/* Banner de financiación */}
      <section id="plan-canje" className="border-y border-white/5 bg-[var(--rcm-graphite)]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 md:flex-row">
          <div>
            <h2 className="font-[var(--font-display)] text-2xl font-extrabold text-white">
              ¿Tenés un usado? <span className="text-[var(--rcm-magenta)]">Plan canje</span>
            </h2>
            <p className="mt-1 text-sm text-[var(--rcm-text-muted)]">Entregá tu equipo como parte de pago y financiá el resto en cuotas fijas.</p>
          </div>
          <a href={wspHref} target="_blank" rel="noopener noreferrer" className="rounded-xl bg-[var(--rcm-magenta)] px-6 py-3 font-bold text-white transition hover:bg-[var(--rcm-magenta-soft)]">
            Consultar mi canje
          </a>
        </div>
      </section>

      {/* Destacados */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="font-[var(--font-display)] text-2xl font-extrabold text-white md:text-3xl">Celulares destacados</h2>
          <Link href="/catalogo" className="text-sm font-semibold text-[var(--rcm-magenta-soft)] hover:text-[var(--rcm-magenta)]">Ver todo el catálogo →</Link>
        </div>
        <CatalogoGrid productos={destacados} config={config} whatsapp={whatsapp} />
      </section>
    </>
  );
}
