export type CityLaunchStage = "planned" | "pilot" | "active" | "paused";

export type CityRecord = {
  id: string;
  code: string;
  name: string;
  state: string;
  timezone: string;
  isActive: boolean;
  launchStage: CityLaunchStage;
  orderCutoffTime: string;
};

export type ProductDomain =
  | "chicken_live"
  | "chicken_chilled"
  | "eggs"
  | "other_poultry";

export type FarmOwnershipType = "partner" | "company_owned";

export type EnterpriseSegment =
  | "hotel"
  | "restaurant"
  | "caterer"
  | "event_company"
  | "cloud_kitchen"
  | "hospital"
  | "school"
  | "college"
  | "corporate_cafeteria"
  | "distributor"
  | "supermarket"
  | "institution";

export type TraceabilityStage =
  | "farm"
  | "pickup"
  | "processing"
  | "quality_check"
  | "chilled_storage"
  | "vehicle"
  | "customer";

export const TRACEABILITY_SEQUENCE: TraceabilityStage[] = [
  "farm",
  "pickup",
  "processing",
  "quality_check",
  "chilled_storage",
  "vehicle",
  "customer",
];

export type ChilledInventoryStatus =
  | "available"
  | "reserved"
  | "dispatched"
  | "quarantined"
  | "expired";

export function isTemperatureExcursion(
  recordedTempCelsius: number,
  minTempCelsius: number,
  maxTempCelsius: number
): boolean {
  return recordedTempCelsius < minTempCelsius || recordedTempCelsius > maxTempCelsius;
}
