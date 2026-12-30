import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { calculateRequiredVehicles } from "@/lib/order-state-machine";

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { success: false, message: "Unauthorized." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const projectedOrderVolumeKg = Number(body.projectedOrderVolumeKg);
    const avgVehicleCapacityKg = Number(body.avgVehicleCapacityKg);
    const tripsPerVehiclePerDay = Number(body.tripsPerVehiclePerDay ?? 1);

    if (
      !Number.isFinite(projectedOrderVolumeKg) ||
      projectedOrderVolumeKg < 0 ||
      !Number.isFinite(avgVehicleCapacityKg) ||
      avgVehicleCapacityKg <= 0 ||
      !Number.isFinite(tripsPerVehiclePerDay) ||
      tripsPerVehiclePerDay <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Provide valid positive avgVehicleCapacityKg, tripsPerVehiclePerDay, and non-negative projectedOrderVolumeKg.",
        },
        { status: 400 }
      );
    }

    const calculatedVehiclesRequired = calculateRequiredVehicles({
      projectedOrderVolumeKg,
      avgVehicleCapacityKg,
      tripsPerVehiclePerDay,
    });

    const dailyFleetCapacityKg =
      calculatedVehiclesRequired * avgVehicleCapacityKg * tripsPerVehiclePerDay;

    const estimatedUtilizationPct =
      dailyFleetCapacityKg > 0
        ? Math.min(100, Math.round((projectedOrderVolumeKg / dailyFleetCapacityKg) * 1000) / 10)
        : 0;

    return NextResponse.json({
      success: true,
      projectedOrderVolumeKg,
      avgVehicleCapacityKg,
      tripsPerVehiclePerDay,
      calculatedVehiclesRequired,
      dailyFleetCapacityKg,
      estimatedUtilizationPct,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid JSON payload." },
      { status: 400 }
    );
  }
}
