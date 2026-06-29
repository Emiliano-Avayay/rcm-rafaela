// ============================================================
//  Lógica de cotización de cuotas (compartida front + chatbot)
//  Usa la config editable del admin (config_finanzas).
// ============================================================

export interface ConfigFinanzas {
  tasa_interes_mensual: number; // % mensual, ej 8.5
  planes_cuotas: number[];      // [3,6,9,12,18,24]
  anticipo_minimo_pct: number;  // %
}

export interface CuotaSimulada {
  cuotas: number;
  valorCuota: number;   // ARS por mes
  total: number;        // total financiado
  anticipo: number;     // anticipo sugerido
}

/**
 * Calcula el valor de cuota fija con sistema francés.
 * Si tasa = 0 => cuotas sin interés (precio / n).
 */
export function calcularCuota(
  precio: number,
  cuotas: number,
  tasaMensualPct: number,
  anticipoPct = 0
): CuotaSimulada {
  const anticipo = Math.round(precio * (anticipoPct / 100));
  const capital = precio - anticipo;
  const i = tasaMensualPct / 100;

  let valorCuota: number;
  if (i === 0) {
    valorCuota = capital / cuotas;
  } else {
    // Sistema francés: C = K * i / (1 - (1+i)^-n)
    valorCuota = (capital * i) / (1 - Math.pow(1 + i, -cuotas));
  }

  return {
    cuotas,
    valorCuota: Math.round(valorCuota),
    total: Math.round(valorCuota * cuotas + anticipo),
    anticipo,
  };
}

/** Devuelve todos los planes disponibles para un precio dado. */
export function simularPlanes(precio: number, cfg: ConfigFinanzas): CuotaSimulada[] {
  return cfg.planes_cuotas.map((n) =>
    calcularCuota(precio, n, cfg.tasa_interes_mensual, cfg.anticipo_minimo_pct)
  );
}

/**
 * Dado un presupuesto/recibo mensual del cliente, sugiere el plan
 * más largo cuya cuota entra en ~30% de su ingreso (regla prudente).
 */
export function sugerirPlanPorIngreso(
  precio: number,
  ingresoMensual: number,
  cfg: ConfigFinanzas
): CuotaSimulada | null {
  const tope = ingresoMensual * 0.3;
  const planes = simularPlanes(precio, cfg).sort((a, b) => a.cuotas - b.cuotas);
  // El primer plan cuya cuota entra en el tope
  return planes.find((p) => p.valorCuota <= tope) ?? null;
}

export const formatARS = (n: number) =>
  new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n);
