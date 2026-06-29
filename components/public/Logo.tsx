import Link from 'next/link';

// Logo RCM para el header.
// Usa el logo real en public/brand/logo-rcm.jpg. Si querés volver al
// círculo CSS (sin imagen), poné USAR_IMAGEN en false.
const USAR_IMAGEN = true;

export default function Logo({ size = 44 }: { size?: number }) {
  return (
    <Link href="/" aria-label="RCM Rafaela — inicio" className="inline-flex items-center gap-2">
      {USAR_IMAGEN ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/brand/logo-rcm.jpg" alt="RCM Rafaela" width={size} height={size} className="rounded-full rcm-glow" />
      ) : (
        <span
          aria-hidden
          style={{ width: size, height: size }}
          className="grid place-items-center rounded-full bg-[var(--rcm-magenta)] font-[var(--font-display)] font-extrabold text-white rcm-glow"
        >
          RCM
        </span>
      )}
      <span className="hidden font-[var(--font-display)] text-lg font-extrabold text-white sm:inline">
        RCM <span className="text-[var(--rcm-magenta)]">Rafaela</span>
      </span>
    </Link>
  );
}
