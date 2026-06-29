import type { Metadata } from 'next';
import { Montserrat, Inter } from 'next/font/google';
import './globals.css';

const montserrat = Montserrat({ subsets: ['latin'], weight: ['700', '800'], variable: '--font-montserrat' });
const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'RCM Rafaela — Celulares financiados en cuotas fijas',
  description:
    'iPhones, Androids, accesorios y servicio técnico en Rafaela. Comprá con DNI o recibo de sueldo. Cuotas fijas en pesos, plan canje y entrega inmediata.',
  openGraph: {
    title: 'RCM Rafaela — Tu próximo celular, financiado',
    description: 'Cuotas fijas en pesos · Plan canje · Con DNI o recibo de sueldo',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${montserrat.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  );
}
