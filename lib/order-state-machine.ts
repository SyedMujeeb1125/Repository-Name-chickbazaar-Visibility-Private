export const ORDER_LIFECYCLE_STATES = [
  "draft",
  "new",
  "confirmed",
  "locked_for_procurement",
  "allocation_pending",
  "allocated",
  "preparing",
  "pickup_scheduled",
  "pickup_in_progress",
  "processing",
  "quality_check",
  "vehicle_assigned",
  "out_for_delivery",
  "dispatched",
  "delivered",
  "invoice_generated",
  "payment_pending",
  "payment_completed",
  "completed",
  "cancelled",
  "rejected",
  "disputed",
] as const;

export type ExtendedOrderStatus = (typeof ORDER_LIFECYCLE_STATES)[number];

const ALLOWED_TRANSITIONS: Record<ExtendedOrderStatus, ExtendedOrderStatus[]> = {
  draft: ["new", "cancelled"],
  new: ["confirmed", "rejected", "cancelled"],
  confirmed: ["locked_for_procurement", "allocation_pending", "allocated", "cancelled"],
  locked_for_procurement: ["allocation_pending", "allocated", "cancelled"],
  allocation_pending: ["allocated", "cancelled"],
  allocated: ["preparing", "pickup_scheduled", "vehicle_assigned", "cancelled"],
  preparing: ["pickup_scheduled", "processing", "quality_check", "vehicle_assigned", "cancelled"],
  pickup_scheduled: ["pickup_in_progress", "cancelled"],
  pickup_in_progress: ["processing", "quality_check", "vehicle_assigned", "disputed"],
  processing: ["quality_check", "disputed"],
  quality_check: ["vehicle_assigned", "disputed", "rejected"],
  vehicle_assigned: ["out_for_delivery", "dispatched", "cancelled"],
  out_for_delivery: ["delivered", "disputed", "cancelled"],
  dispatched: ["delivered", "disputed", "cancelled"],
  delivered: ["invoice_generated", "payment_pending", "payment_completed", "completed", "disputed"],
  invoice_generated: ["payment_pending", "payment_completed", "completed", "disputed"],
  payment_pending: ["payment_completed", "completed", "disputed"],
  payment_completed: ["completed"],
  completed: [],
  cancelled: [],
  rejected: [],
  disputed: ["completed", "cancelled", "payment_pending", "payment_completed"],
};

export function canTransitionOrderStatus(
  fromStatus: string,
  toStatus: string
): boolean {
  const from = fromStatus.trim().toLowerCase() as ExtendedOrderStatus;
  const to = toStatus.trim().toLowerCase() as ExtendedOrderStatus;

  const allowed = ALLOWED_TRANSITIONS[from];
  if (!allowed) return false;
  return allowed.includes(to);
}

export function getAllowedNextStatuses(fromStatus: string): ExtendedOrderStatus[] {
  const from = fromStatus.trim().toLowerCase() as ExtendedOrderStatus;
  return ALLOWED_TRANSITIONS[from] ?? [];
}

/**
 * Computes city-level fleet requirement from actual order volume,
 * vehicle capacity, and trips per vehicle per day.
 */
export function calculateRequiredVehicles(params: {
  projectedOrderVolumeKg: number;
  avgVehicleCapacityKg: number;
  tripsPerVehiclePerDay: number;
}): number {
  const { projectedOrderVolumeKg, avgVehicleCapacityKg, tripsPerVehiclePerDay } = params;
  if (
    !Number.isFinite(projectedOrderVolumeKg) ||
    projectedOrderVolumeKg <= 0 ||
    !Number.isFinite(avgVehicleCapacityKg) ||
    avgVehicleCapacityKg <= 0 ||
    !Number.isFinite(tripsPerVehiclePerDay) ||
    tripsPerVehiclePerDay <= 0
  ) {
    return 0;
  }

  return Math.ceil(
    projectedOrderVolumeKg / (avgVehicleCapacityKg * tripsPerVehiclePerDay)
  );
}
