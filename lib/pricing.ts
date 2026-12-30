/**
 * ChickBazaar Automated Pricing Engine
 * Single source of truth for daily paper-rate margin calculation.
 *
 * Rule: ChickBazaar keeps a fixed platform margin of ₹3/kg.
 * Example: Farm lists at ₹35/kg -> Wholesalers/Distributors see ₹38/kg.
 */
export const CHICKBAZAAR_MARGIN_PER_KG = 3;

export function getBuyerRatePerKg(farmRatePerKg: number | null | undefined): number | null {
  const rate = Number(farmRatePerKg);
  if (!Number.isFinite(rate) || rate <= 0) return null;
  return Math.round((rate + CHICKBAZAAR_MARGIN_PER_KG) * 100) / 100;
}

export function getPlatformProfit(weightKg: number, marginPerKg = CHICKBAZAAR_MARGIN_PER_KG): number {
  const kg = Number(weightKg);
  if (!Number.isFinite(kg) || kg <= 0) return 0;
  return Math.round(kg * marginPerKg * 100) / 100;
}

export function formatInr(amount: number | null | undefined): string {
  const value = Number(amount);
  if (!Number.isFinite(value)) return "₹0";
  return `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}
