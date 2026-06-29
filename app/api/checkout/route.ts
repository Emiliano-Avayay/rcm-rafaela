// POST /api/checkout — crea una preferencia de pago en Mercado Pago.
// Recibe { items: [{ titulo, precio, cantidad }], comprador }.
import { MercadoPagoConfig, Preference } from 'mercadopago';

export async function POST(req: Request) {
  if (!process.env.MP_ACCESS_TOKEN) {
    return Response.json({ error: 'Mercado Pago no configurado (MP_ACCESS_TOKEN).' }, { status: 503 });
  }
  const { items, comprador } = await req.json();
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

  const client = new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN });
  const pref = await new Preference(client).create({
    body: {
      items: items.map((it: any, i: number) => ({
        id: String(i),
        title: it.titulo,
        quantity: it.cantidad ?? 1,
        unit_price: Number(it.precio),
        currency_id: 'ARS',
      })),
      payer: comprador ? { name: comprador.nombre, email: comprador.email } : undefined,
      back_urls: {
        success: `${site}/checkout/exito`,
        failure: `${site}/checkout/error`,
        pending: `${site}/checkout/pendiente`,
      },
      auto_return: 'approved',
      notification_url: `${site}/api/webhooks/mercadopago`,
    },
  });

  return Response.json({ id: pref.id, init_point: pref.init_point });
}
