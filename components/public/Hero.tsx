import Link from 'next/link';

const BENEFICIOS = [
  '100% financiado',
  'Cuotas fijas en pesos',
  'Con DNI o recibo de sueldo',
  'Entrega inmediata',
  'Plan canje disponible',
  'Stock real actualizado',
];

export default function Hero({ whatsappHref }: { whatsappHref: string }) {
  return (
    <section className="relative overflow-hidden">
      {/* glow de fondo */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-[var(--rcm-magenta)] opacity-20 blur-[120px]" />
      <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <span className="inline-block rounded-full bg-[var(--rcm-magenta)]/15 px-4 py-1.5 text-xs font-bold tracking-wide text-[var(--rcm-magenta-soft)]">
          100% FINANCIADO · CUOTAS FIJAS EN PESOS
        </span>
        <h1 className="mt-4 max-w-2xl font-[var(--font-display)] text-4xl font-extrabold leading-tight text-white md:text-6xl">
          Tu próximo celular, financiado en <span className="text-[var(--rcm-magenta)]">cuotas fijas</span>
        </h1>
        <p className="mt-4 max-w-xl text-base text-[var(--rcm-text-muted)] md:text-lg">
          iPhones, Androids, accesorios y servicio técnico en Rafaela. Comprá con DNI o recibo de
          sueldo y recibí asesoramiento personalizado por WhatsApp.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/catalogo" className="rounded-xl bg-[var(--rcm-magenta)] px-6 py-3 font-bold text-white transition hover:bg-[var(--rcm-magenta-soft)] rcm-glow">
            Ver celulares disponibles
          </Link>
          <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="rounded-xl border border-[var(--rcm-magenta)]/60 px-6 py-3 font-semibold text-white transition hover:bg-[var(--rcm-magenta)]/10">
            Hablar por WhatsApp
          </a>
        </div>

        {/* tira de beneficios */}
        <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2" id="financiacion">
          {BENEFICIOS.map((b) => (
            <span key={b} className="text-sm text-[var(--rcm-text-muted)]">
              <span className="text-[var(--rcm-magenta)]">✓</span> {b}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
