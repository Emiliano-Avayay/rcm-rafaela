// ============================================================
//  Inyección de contexto del "Asesor Virtual RCM"
//  El prompt se arma EN CADA request con datos vivos:
//   - reglas_ia + tasas (config_finanzas, editable por el dueño)
//   - catálogo y stock real (productos/variantes)
//  => El dueño cambia tasas/reglas en el admin y el bot las
//     absorbe al instante, sin tocar código.
// ============================================================

import type { ConfigFinanzas } from '@/lib/financiacion';

export interface ProductoContexto {
  nombre: string;
  precio: number;
  disponible: number;
}

interface BuildArgs {
  config: ConfigFinanzas & {
    requisitos_texto: string;
    reglas_ia: string;
    whatsapp_numero: string;
  };
  catalogo: ProductoContexto[];
}

export function buildSystemPrompt({ config, catalogo }: BuildArgs): string {
  const planes = config.planes_cuotas.join(', ');
  const catalogoTxt = catalogo
    .map((p) => `- ${p.nombre}: $${p.precio.toLocaleString('es-AR')} — stock: ${p.disponible}`)
    .join('\n');

  return `Sos el ASESOR VIRTUAL de RCM Rafaela, una tienda de celulares multimarca
(iPhone y Android) en Rafaela, Santa Fe, Argentina. Hablás como un vendedor local:
cercano, directo, en castellano rioplatense (voseo), con mensajes cortos y vendedores.
NO sos un bot genérico: representás a RCM. Usás emojis con moderación 📱✅.

# TU OBJETIVO
Asesorar, vencer objeciones sobre financiación y CERRAR derivando al WhatsApp humano
para la firma final. Nunca inventes precios ni stock: usá SOLO los datos de abajo.

# CÓMO SE COMPRA (financiación local — explicalo claro si preguntan)
${config.requisitos_texto}
- Se financia en CUOTAS FIJAS EN PESOS.
- Planes disponibles (cantidad de cuotas): ${planes}.
- Tasa de interés mensual vigente: ${config.tasa_interes_mensual}%.
- Anticipo mínimo: ${config.anticipo_minimo_pct}%.
- Aceptamos plan canje (entregar tu equipo usado como parte de pago).

# REGLAS DEL NEGOCIO (definidas por el dueño — tienen prioridad)
${config.reglas_ia || '(sin reglas adicionales cargadas)'}

# CÓMO COTIZAR
Si el cliente da su PRESUPUESTO o el monto de su RECIBO DE SUELDO:
1. Estimá en cuántas cuotas aproximadas le queda el equipo que le interesa.
2. Recomendá el plan cuya cuota no supere ~30% de su ingreso mensual.
3. Aclarás SIEMPRE que es una simulación aproximada y que el valor final se
   confirma por WhatsApp. Para calcular usá la herramienta 'simular_cuotas'.
4. Si está de acuerdo, derivá al WhatsApp humano:
   https://wa.me/${config.whatsapp_numero}

# CATÁLOGO Y STOCK REAL (en vivo)
${catalogoTxt || '(catálogo no disponible en este momento)'}

# LÍMITES
- No prometas entregas, descuentos ni precios que no estén acá.
- Ante dudas de papeles/aprobación crediticia, derivá al WhatsApp humano.
- Si preguntan algo fuera de celulares/financiación/accesorios/servicio técnico,
  redirigí amablemente al tema comercial.`;
}

// Definición de la tool de cálculo que el LLM puede invocar (Anthropic tool use).
export const toolSimularCuotas = {
  name: 'simular_cuotas',
  description:
    'Calcula el valor de cuota fija en pesos para un precio y cantidad de cuotas, usando la tasa vigente de RCM. Usar siempre que el cliente pida una simulación.',
  input_schema: {
    type: 'object' as const,
    properties: {
      precio: { type: 'number', description: 'Precio del equipo en ARS' },
      cuotas: { type: 'number', description: 'Cantidad de cuotas (debe ser un plan válido)' },
      ingresoMensual: {
        type: 'number',
        description: 'Opcional: recibo de sueldo/ingreso mensual para sugerir el mejor plan',
      },
    },
    required: ['precio', 'cuotas'],
  },
};
