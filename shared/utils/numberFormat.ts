const numberFormatterUS2 = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function toFiniteNumber(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
}

export function formatNumberUS2(value: unknown): string {
  return numberFormatterUS2.format(toFiniteNumber(value));
}

export function formatPercentUS2(value: unknown): string {
  return `${formatNumberUS2(value)}%`;
}
