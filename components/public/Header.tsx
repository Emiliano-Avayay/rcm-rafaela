import Link from 'next/link';
import Logo from './Logo';

export default function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-white/5 bg-[var(--rcm-black)]/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Logo />
        <nav className="hidden items-center gap-6 text-sm text-[var(--rcm-text-muted)] md:flex">
          <Link href="/catalogo" className="transition hover:text-white">Celulares</Link>
          <Link href="/catalogo?cat=accesorio" className="transition hover:text-white">Accesorios</Link>
          <Link href="/#financiacion" className="transition hover:text-white">Financiación</Link>
          <Link href="/#plan-canje" className="transition hover:text-white">Plan canje</Link>
        </nav>
        <Link
          href="/catalogo"
          className="rounded-xl bg-[var(--rcm-magenta)] px-4 py-2 text-sm font-bold text-white transition hover:bg-[var(--rcm-magenta-soft)]"
        >
          Ver celulares
        </Link>
      </div>
    </header>
  );
}
