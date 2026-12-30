import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getTodayIstDate } from "@/lib/marketplace";
import { supabase } from "@/lib/supabase";

const MIN_VALID_RATE = 40;
const MAX_VALID_RATE = 350;

/**
 * Ingests zone-wise daily live chicken paper rates (₹/kg) from WhatsApp/SMS bots or admin.
 * Strictly validates ₹40–₹350/kg sanity bounds so typos are flagged instead of published.
 */
export async function POST(request: Request) {
  const configuredSecret = process.env.WHATSAPP_RATE_WEBHOOK_SECRET;
  const providedSecret = request.headers.get("x-webhook-secret");
  const isAdmin = await isAdminAuthenticated();

  if (!isAdmin) {
    if (!configuredSecret || providedSecret !== configuredSecret) {
      return NextResponse.json(
        { success: false, message: "Unauthorized webhook request." },
        { status: 401 }
      );
    }
  }

  try {
    const body = await request.json();
    const entries = Array.isArray(body.entries) ? body.entries : [body];
    const rateDate = String(body.rateDate ?? getTodayIstDate()).trim();

    const accepted: any[] = [];
    const flagged: any[] = [];
    const unmatched: any[] = [];

    for (const raw of entries) {
      const stateCode = String(raw.stateCode ?? raw.state_code ?? "").trim().toUpperCase();
      const zoneName = String(raw.zoneName ?? raw.zone_name ?? "").trim();
      const paperRate = Number(raw.paperRate ?? raw.paper_rate ?? 0);
      const netBillingRaw = raw.netBillingRate ?? raw.net_billing_rate;
      const netBillingRate =
        netBillingRaw !== undefined && netBillingRaw !== null && netBillingRaw !== ""
          ? Number(netBillingRaw)
          : null;
      const deltaChange = Number(raw.deltaChange ?? raw.delta_change ?? 0);

      if (!stateCode || !zoneName || !Number.isFinite(paperRate) || paperRate <= 0) {
        unmatched.push({ stateCode, zoneName, reason: "Missing required fields" });
        continue;
      }

      const { data: zone } = await supabase
        .from("market_zones")
        .select("id")
        .eq("state_code", stateCode)
        .ilike("zone_name", zoneName)
        .maybeSingle();

      if (!zone) {
        unmatched.push({ stateCode, zoneName, reason: "Zone not found in market_zones" });
        continue;
      }

      const isOutOfBounds = paperRate < MIN_VALID_RATE || paperRate > MAX_VALID_RATE;
      const status = isOutOfBounds ? "flagged" : isAdmin ? "verified" : "pending_review";
      const flagReason = isOutOfBounds
        ? `Rate ₹${paperRate}/kg is outside sanity bounds (₹${MIN_VALID_RATE}–₹${MAX_VALID_RATE}/kg)`
        : null;

      const { error } = await supabase
        .from("zone_daily_rates")
        .upsert(
          {
            zone_id: zone.id,
            rate_date: rateDate,
            paper_rate: paperRate,
            net_billing_rate:
              netBillingRate && Number.isFinite(netBillingRate) ? netBillingRate : null,
            delta_change: Number.isFinite(deltaChange) ? deltaChange : 0,
            source_type: isAdmin ? "ADMIN_MANUAL" : "WHATSAPP_BOT",
            status,
            flag_reason: flagReason,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "zone_id,rate_date" }
        );

      if (error) {
        flagged.push({ stateCode, zoneName, reason: error.message });
        continue;
      }

      if (isOutOfBounds) {
        flagged.push({ stateCode, zoneName, paperRate, reason: flagReason });
      } else {
        accepted.push({ stateCode, zoneName, paperRate, status });
      }
    }

    return NextResponse.json({
      success: true,
      rateDate,
      acceptedCount: accepted.length,
      flagged,
      unmatched,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid JSON payload." },
      { status: 400 }
    );
  }
}
