// Referencia histórica del sitio, tal como la reportó cada proveedor para el mismo
// periodo. Cifras entregadas por Jhon el 29/12/2026. Cada proveedor cuenta distinto:
// nunca se suman ni se mezclan entre sí ni con la medición propia.
export const WEB_REFERENCE = {
  from: "2026-11-29",
  to: "2026-12-28",
  label: "29 de noviembre al 28 de diciembre de 2026",
  metricool: {
    name: "Metricool",
    totals: [
      { label: "Vistas de página", value: 983 },
      { label: "Visitas", value: 864 },
      { label: "Visitantes", value: 763 },
    ],
    countries: [
      { code: "CN", value: 372 },
      { code: "US", value: 175 },
      { code: "VE", value: 125 },
    ],
    accessesTotal: 980,
    accesses: [
      { source: "Directo", value: 755 },
      { source: "Google", value: 192 },
      { source: "Bing", value: 9 },
      { source: "DuckDuckGo", value: 9 },
      { source: "Yahoo", value: 8 },
      { source: "Gemini", value: 3 },
      { source: "Instagram", value: 1 },
      { source: "Facebook", value: 1 },
      { source: "Otros", value: 2 },
    ],
  },
  lovable: {
    name: "Lovable Analytics",
    totals: [{ label: "Visitantes", value: 1824 }],
    countries: [
      { code: "CN", value: 51 },
      { code: "US", value: 1016 },
      { code: "VE", value: 165 },
    ],
    accesses: [{ source: "Gemini", value: 3 }],
  },
} as const;
