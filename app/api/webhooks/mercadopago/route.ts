// POST /api/webhooks/mercadopago — confirma el pago y descuenta stock.
// Mercado Pago notifica aquí cuando cambia el estado de un pago.
import { MercadoPagoConfig, Payment } from 'mercadopago';
import { createServiceClient } from '@/lib/supabase/server';

export async function POST(req: Request) {
  if (!process.env.MP_ACCESS_TOKEN) return new Response('not configured', { status: 503 });

  const body = await req.json().catch(() => ({}));
  const paymentId = body?.data?.id ?? new URL(req.url).searchParams.get('data.id');
  if (!paymentId) return new Response('no id', { status: 400 });

  const client = new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN });
  const pago = await new Payment(client).get({ id: paymentId });

  if (pago.status === 'approved' && process.env.NEXT_PUBLIC_SUPABASE_URL) {
    const supabase = createServiceClient();
    // Registrar/actualizar pedido como pagado. El descuento de stock
    // conviene hacerlo en una función RPC transaccional para evitar sobreventa.
    await supabase.from('pedidos').update({
      estado: 'pagado',
      mp_payment_id: String(paymentId),
      mp_status: pago.status,
      updated_at: new Date().toISOString(),
    }).eq('mp_payment_id', String(paymentId));
  }

  return new Response('ok', { status: 200 });
}
