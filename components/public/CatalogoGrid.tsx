'use client';

import ProductCard from './ProductCard';
import type { Producto } from '@/lib/data';
import type { ConfigFinanzas } from '@/lib/financiacion';

interface Props {
  productos: Producto[];
  config: ConfigFinanzas;
  whatsapp: { numero: string; mensaje: string };
}

export default function CatalogoGrid({ productos, config, whatsapp }: Props) {
  if (productos.length === 0) {
    return <p className="py-16 text-center text-[var(--rcm-text-muted)]">No hay productos para mostrar.</p>;
  }
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {productos.map((p) => (
        <ProductCard
          key={p.id}
          id={p.id}
          nombre={p.nombre}
          precio={p.precio}
          imagen={p.imagen}
          stockInicial={p.stock}
          financiado={p.financiado}
          planCanje={p.planCanje}
          config={config}
          whatsapp={whatsapp}
          onSimular={() =>
            window.open(
              `https://wa.me/${whatsapp.numero}?text=${encodeURIComponent(`${whatsapp.mensaje} simular cuotas de ${p.nombre}`)}`,
              '_blank'
            )
          }
        />
      ))}
    </div>
  );
}
