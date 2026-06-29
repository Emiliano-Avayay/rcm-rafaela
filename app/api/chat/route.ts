// ============================================================
//  POST /api/chat — Asesor Virtual RCM (Anthropic)
//  Inyecta config + catálogo con stock real y resuelve la tool
//  'simular_cuotas' en el server con la tasa vigente.
//  En modo demo (sin ANTHROPIC_API_KEY) responde con una guía
//  básica + derivación a WhatsApp, para que el chat ande igual.
// ============================================================

import Anthropic from '@anthropic-ai/sdk';
import { buildSystemPrompt, toolSimularCuotas } from '@/lib/ai/systemPrompt';
import { calcularCuota, sugerirPlanPorIngreso, formatARS } from '@/lib/financiacion';
import { getConfig, getProductos } from '@/lib/data';

export async function POST(req: Request) {
  const { messages } = await req.json();

  const [cfg, productos] = await Promise.all([getConfig(), getProductos()]);
  const catalogo = productos.map((p) => ({ nombre: p.nombre, precio: p.precio, disponible: p.stock }));

  // ---- Modo demo: sin API key, respondemos sin LLM ----
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json({ reply: respuestaDemo(messages, cfg) });
  }

  const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const system = buildSystemPrompt({ config: cfg as any, catalogo });

  const convo = [...messages];
  for (let i = 0; i < 3; i++) {
    const resp = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 700,
      system,
      tools: [toolSimularCuotas],
      messages: convo,
    });

    const toolUse = resp.content.find((c: any) => c.type === 'tool_use') as any;
    if (!toolUse) {
      const text = resp.content.filter((c: any) => c.type === 'text').map((c: any) => c.text).join('');
      return Response.json({ reply: text });
    }

    const { precio, cuotas, ingresoMensual } = toolUse.input;
    const sim = calcularCuota(precio, cuotas, cfg.tasa_interes_mensual, cfg.anticipo_minimo_pct);
    const sugerido = ingresoMensual ? sugerirPlanPorIngreso(precio, ingresoMensual, cfg) : null;

    convo.push({ role: 'assistant', content: resp.content });
    convo.push({
      role: 'user',
      content: [{ type: 'tool_result', tool_use_id: toolUse.id, content: JSON.stringify({ simulacion: sim, planSugerido: sugerido }) }],
    });
  }

  return Response.json({ reply: 'Mejor seguimos por WhatsApp para darte el número exacto 📱' });
}

// Respuesta heurística simple para el modo demo (sin IA).
function respuestaDemo(messages: any[], cfg: any): string {
  const ultimo = (messages.at(-1)?.content ?? '').toString().toLowerCase();
  const wsp = `https://wa.me/${cfg.whatsapp_numero}`;

  const montos = ultimo.match(/\d[\d.\s]{3,}/g)?.map((m: string) => Number(m.replace(/[.\s]/g, ''))) ?? [];
  if (montos.length) {
    const precio = montos[0];
    const c = calcularCuota(precio, 12, cfg.tasa_interes_mensual, cfg.anticipo_minimo_pct);
    return `Con ${formatARS(precio)} podés llevarte un equipo en 12 cuotas de aprox. ${formatARS(c.valorCuota)} 📱\n\nEs una estimación; el valor final lo cerramos por WhatsApp: ${wsp}`;
  }
  if (/cuota|financ|precio|plan/.test(ultimo))
    return `${cfg.requisitos_texto} Trabajamos planes de ${cfg.planes_cuotas?.join(', ')} cuotas. Contame tu presupuesto o pasá por WhatsApp para asesorarte: ${wsp}`;
  if (/canje|usado|entrego/.test(ultimo))
    return `¡Sí! Tomamos tu usado como parte de pago (plan canje). Escribinos el modelo de tu equipo actual por WhatsApp y te cotizamos: ${wsp}`;
  if (/dni|recibo|sueldo|requisito/.test(ultimo))
    return `Para financiar necesitás DNI o recibo de sueldo. ${cfg.requisitos_texto} ¿Querés que te pasemos opciones? ${wsp}`;
  return `¡Hola! Soy el asesor de RCM 📱 Puedo ayudarte con financiación, cuotas, plan canje y stock. Contame qué equipo buscás o tu presupuesto, o escribinos directo por WhatsApp: ${wsp}`;
}
