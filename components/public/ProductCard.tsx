'use client';

// ============================================================
//  ProductCard — Tarjeta de catálogo de alta conversión (RCM)
//  - Identidad visual del Instagram (card oscura + glow magenta)
//  - Disparador de escasez dinámico (stock < 3 => rojo urgencia)
//  - Stock en tiempo real vía Supabase Realtime
//  - CTA primario WhatsApp + CTA secundario "Simular cuotas"
// ============================================================

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/client';
import { calcularCuota, formatARS, type ConfigFinanzas } from '@/lib/financiacion';

export interface ProductCardProps {
  id: string;
  nombre: string;            // "iPhone 15 Pro Max 256GB"
  precio: number;            // ARS
  imagen: string;
  stockInicial: number;
  financiado?: boolean;
  planCanje?: boolean;
  config: ConfigFinanzas;    // tasa/planes desde el admin
  whatsapp: { numero: string; mensaje: string };
  onSimular?: (id: string) => void; // abre modal/chatbot con simulador
}

export default function ProductCard({
  id, nombre, precio, imagen, stockInicial,
  financiado = true, planCanje = false, config, whatsapp, onSimular,
}: ProductCardProps) {
  const [stock, setStock] = useState(stockInicial);

  // --- Stock en tiempo real: escucha cambios del admin sobre `variantes` ---
  useEffect(() => {
    // En modo demo (sin Supabase) no hay realtime: el stock queda estático.
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return;
    const supabase = createClient();
    const canal = supabase
      .channel(`stock-${id}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'productos', filter: `id=eq.${id}` },
        (payload) => {
          const nuevo = (payload.new as { stock?: number })?.stock;
          if (typeof nuevo === 'number') setStock(nuevo);
        }
      )
      .subscribe();
    return () => { supabase.removeChannel(canal); };
  }, [id]);

  const agotado = stock <= 0;
  const escaso = stock > 0 && stock < 3; // gatillo de urgencia
  const cuotaRef = calcularCuota(precio, 12, config.tasa_interes_mensual, config.anticipo_minimo_pct);

  const wspHref =
    `https://wa.me/${whatsapp.numero}?text=` +
    encodeURIComponent(`${whatsapp.mensaje} ${nombre} (${formatARS(precio)})`);

  return (
    <article
      className="group relative flex flex-col overflow-hidden rounded-[var(--radius-card)]
                 bg-[var(--rcm-card)] ring-1 ring-white/5 transition
                 hover:-translate-y-1 hover:ring-[var(--rcm-magenta)]/60 hover:rcm-glow"
    >
      {/* Badges superiores */}
      <div className="absolute left-3 top-3 z-10 flex flex-wrap gap-2">
        {financiado && <Badge>100% financiado</Badge>}
        {planCanje && <Badge variant="ghost">Plan canje</Badge>}
      </div>

      {/* Imagen protagonista */}
      <div className="relative aspect-square bg-[var(--rcm-graphite)]">
        <Image
          src={imagen}
          alt={nombre}
          fill
          sizes="(max-width:768px) 50vw, 25vw"
          className={`object-contain p-5 transition group-hover:scale-105 ${agotado ? 'opacity-40' : ''}`}
        />
        {agotado && (
          <span className="absolute inset-0 grid place-items-center text-sm font-bold text-white/80">
            SIN STOCK
          </span>
        )}
      </div>

      {/* Cuerpo */}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="font-[var(--font-display)] text-base font-extrabold leading-tight text-[var(--rcm-white)]">
          {nombre}
        </h3>

        {/* Precio + cuota estimada */}
        <div>
          <p className="text-xl font-extrabold text-[var(--rcm-white)]">{formatARS(precio)}</p>
          <p className="text-xs text-[var(--rcm-text-muted)]">
            o <span className="rcm-highlight">12x {formatARS(cuotaRef.valorCuota)}</span> en pesos
          </p>
        </div>

        {/* Disparador de escasez */}
        <p
          className={`text-sm font-semibold ${
            escaso ? 'text-[var(--rcm-urgencia)] animate-pulse' : 'text-[var(--rcm-text-muted)]'
          }`}
        >
          {agotado
            ? 'Sin unidades — consultá ingreso'
            : escaso
            ? `🔥 ¡Solo ${stock} ${stock === 1 ? 'unidad disponible' : 'unidades disponibles'}!`
            : `Stock disponible (${stock})`}
        </p>

        {/* CTAs */}
        <div className="mt-2 flex flex-col gap-2">
          <a
            href={wspHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-xl bg-[var(--rcm-magenta)]
                       px-4 py-2.5 text-sm font-bold text-white transition
                       hover:bg-[var(--rcm-magenta-soft)]"
          >
            Consultar por WhatsApp
          </a>
          <button
            type="button"
            onClick={() => onSimular?.(id)}
            className="rounded-xl border border-[var(--rcm-magenta)]/60 px-4 py-2
                       text-sm font-semibold text-[var(--rcm-white)] transition
                       hover:bg-[var(--rcm-magenta)]/10"
          >
            Simular cuotas
          </button>
        </div>
      </div>
    </article>
  );
}

function Badge({ children, variant = 'solid' }: { children: React.ReactNode; variant?: 'solid' | 'ghost' }) {
  return (
    <span
      className={
        variant === 'solid'
          ? 'rounded-full bg-[var(--rcm-magenta)] px-2.5 py-1 text-[11px] font-bold text-white shadow'
          : 'rounded-full border border-[var(--rcm-magenta)]/70 bg-black/40 px-2.5 py-1 text-[11px] font-bold text-[var(--rcm-magenta-soft)]'
      }
    >
      {children}
    </span>
  );
}
