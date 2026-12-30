export const BENGALURU_TERRITORIES = [
  "North Bengaluru",
  "South Bengaluru",
  "East Bengaluru",
  "West Bengaluru",
  "Central Bengaluru",
] as const;

export type BengaluruTerritory = (typeof BENGALURU_TERRITORIES)[number];

export const RETAILER_DELIVERY_SLOTS = [
  "5:00 AM – 7:00 AM",
  "7:00 AM – 9:00 AM",
  "9:00 AM – 11:00 AM",
  "11:00 AM – 1:00 PM",
] as const;

export type RetailerDeliverySlot = (typeof RETAILER_DELIVERY_SLOTS)[number];

/**
 * Bengaluru Daily Requirement Window (IST):
 * - Open from daily paper rate release (11:00 AM IST) through 5:00 AM IST next morning.
 * - Closed between 5:00 AM IST and 11:00 AM IST while morning deliveries are underway.
 */
export function getRequirementWindowStatus(now: Date = new Date()): {
  isOpen: boolean;
  label: string;
  detail: string;
  istHour: number;
} {
  const hourStr = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    hour12: false,
  }).format(now);
  const istHour = Number(hourStr);

  // Closed window: 05:00 <= IST hour < 11:00
  const isClosed = istHour >= 5 && istHour < 11;

  if (isClosed) {
    return {
      isOpen: false,
      label: "Window Closed (5:00 AM Cutoff Passed)",
      detail:
        "Morning deliveries are active. New requirements open when today's paper rate releases (around 11:00 AM IST).",
      istHour,
    };
  }

  return {
    isOpen: true,
    label: "Requirement Window Open",
    detail:
      "Submit your kg requirement and preferred delivery slot before 5:00 AM IST.",
    istHour,
  };
}
