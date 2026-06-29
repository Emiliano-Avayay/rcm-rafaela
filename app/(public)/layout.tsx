import dynamic from 'next/dynamic';
import Header from '@/components/public/Header';
import WhatsAppFloat from '@/components/public/WhatsAppFloat';
import { getConfig } from '@/lib/data';

// El chat se carga aparte para no inflar el bundle inicial (mejor LCP).
const ChatWidget = dynamic(() => import('@/components/chat/ChatWidget'));

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const config = await getConfig();
  return (
    <>
      <Header />
      <main className="min-h-screen">{children}</main>
      <Footer numero={config.whatsapp_numero} />
      <WhatsAppFloat numero={config.whatsapp_numero} mensaje={config.whatsapp_mensaje} />
      <ChatWidget />
    </>
  );
}

function Footer({ numero }: { numero: string }) {
  return (
    <footer className="border-t border-white/5 bg-[var(--rcm-graphite)] py-10">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 md:grid-cols-3">
        <div>
          <p className="font-[var(--font-display)] text-lg font-extrabold text-white">RCM <span className="text-[var(--rcm-magenta)]">Rafaela</span></p>
          <p className="mt-2 text-sm text-[var(--rcm-text-muted)]">Celulares multimarca financiados en cuotas fijas. iPhone, Android, accesorios y servicio técnico.</p>
        </div>
        <div className="text-sm text-[var(--rcm-text-muted)]">
          <p className="mb-2 font-bold text-white">Financiación</p>
          <p>Cuotas fijas en pesos</p>
          <p>Con DNI o recibo de sueldo</p>
          <p>Plan canje disponible</p>
        </div>
        <div className="text-sm text-[var(--rcm-text-muted)]">
          <p className="mb-2 font-bold text-white">Contacto</p>
          <a href={`https://wa.me/${numero}`} target="_blank" rel="noopener noreferrer" className="text-[var(--rcm-whatsapp)]">WhatsApp</a>
          <p className="mt-1">Rafaela, Santa Fe</p>
        </div>
      </div>
      <p className="mt-8 text-center text-xs text-[var(--rcm-text-muted)]">© {new Date().getFullYear()} RCM Rafaela. Todos los derechos reservados.</p>
    </footer>
  );
}
