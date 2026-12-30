import { NextResponse } from "next/server";
import { getAuthenticatedDriverId } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import { calculateOrderFinancials } from "@/lib/order-financials";

export async function POST(
  request: Request
) {
  console.log("===== DRIVER DELIVER API STARTED =====");

  const driverId = await getAuthenticatedDriverId();

  if (!driverId) {
    return NextResponse.json(
      {
        success: false,
        message: "Driver authentication required.",
      },
      {
        status: 401,
      }
    );
  }

  const { data: driver, error: driverError } =
    await supabase
      .from("users")
      .select("id, name, mobile, role, active")
      .eq("id", driverId)
      .eq("role", "delivery")
      .eq("active", true)
      .maybeSingle();

  if (driverError) {
    console.error(
      "[DRIVER_DELIVER][DRIVER_LOOKUP]",
      driverError
    );

    return NextResponse.json(
      {
        success: false,
        message: "Unable to verify driver account.",
      },
      {
        status: 500,
      }
    );
  }

  if (!driver) {
    return NextResponse.json(
      {
        success: false,
        message: "Driver account unavailable.",
      },
      {
        status: 403,
      }
    );
  }

  const contentType =
    request.headers.get("content-type") || "";

  let formData: FormData | null = null;
  let jsonBody: Record<string, unknown> = {};

  try {
    if (
      contentType
        .toLowerCase()
        .startsWith("multipart/form-data")
    ) {
      formData = await request.formData();
    } else if (
      contentType
        .toLowerCase()
        .includes("application/json")
    ) {
      const parsed = await request.json();

      if (
        parsed &&
        typeof parsed === "object" &&
        !Array.isArray(parsed)
      ) {
        jsonBody =
          parsed as Record<string, unknown>;
      }
    } else {
      return NextResponse.json(
        {
          success: false,
          message:
            "Unsupported delivery request format.",
        },
        {
          status: 415,
        }
      );
    }
  } catch (error) {
    console.error(
      "[DRIVER_DELIVER][BODY_PARSE]",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to read delivery request.",
      },
      {
        status: 400,
      }
    );
  }

  const getField = (
    name: string
  ): unknown =>
    formData
      ? formData.get(name)
      : jsonBody[name];

  const orderId = String(
    getField("orderId") || ""
  ).trim();

  if (!orderId) {
    return NextResponse.json(
      {
        success: false,
        message: "Order ID is required.",
      },
      {
        status: 400,
      }
    );
  }

  const { data: order, error: orderError } =
    await supabase
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .eq("assigned_driver", driver.name)
      .single();

  if (orderError || !order) {
    console.warn(
      "[DRIVER_DELIVER][ORDER_ACCESS_DENIED]",
      {
        driverId: driver.id,
        orderId,
      }
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "This order is not assigned to your driver account.",
      },
      {
        status: 403,
      }
    );
  }

  const deliveryStatus = String(
    order.status || ""
  ).trim().toLowerCase();

  const allowedDeliveryStatuses = [
    "out_for_delivery",
  ];

  if (!allowedDeliveryStatuses.includes(deliveryStatus)) {
    console.warn(
      "[DRIVER_DELIVER][INVALID_STATUS]",
      {
        driverId: driver.id,
        orderId,
        status: order.status,
      }
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "This order is not ready for delivery completion.",
        status: order.status,
      },
      {
        status: 409,
      }
    );
  }

  const actualWeight = Number(
    getField("actualWeight") || 0
  );

  if (
    !Number.isFinite(actualWeight) ||
    actualWeight <= 0
  ) {
    return NextResponse.json(
      {
        success: false,
        message: "Enter a valid actual delivery weight.",
      },
      {
        status: 400,
      }
    );
  }

  const deliveryNotes = String(
    getField("deliveryNotes") || ""
  );

  const cashReceived = Number(
    getField("cashReceived") || 0
  );

  const upiReceived = Number(
    getField("upiReceived") || 0
  );

  const paymentMode = String(
    getField("paymentMode") || ""
  );

  const upiTransactionId = String(
    getField("upiTransactionId") || ""
  );

  if (
    !Number.isFinite(cashReceived) ||
    cashReceived < 0 ||
    !Number.isFinite(upiReceived) ||
    upiReceived < 0
  ) {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid payment amount.",
      },
      {
        status: 400,
      }
    );
  }

  const podPhoto =
    formData?.get("podPhoto") as File | null;

  console.log(
    "[DRIVER_DELIVER]",
    {
      driverId: driver.id,
      orderId,
      podSize: podPhoto?.size ?? 0,
      podName: podPhoto?.name ?? "",
    }
  );

  let podPhotoUrl = "";

  if (
    podPhoto &&
    podPhoto.size > 0
  ) {
    const MAX_POD_BYTES = 10 * 1024 * 1024;
    const allowedMimeTypes = new Set([
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
    ]);

    if (podPhoto.size > MAX_POD_BYTES) {
      return NextResponse.json(
        {
          success: false,
          message: "Proof of delivery image must be 10 MB or smaller.",
        },
        { status: 400 }
      );
    }

    if (podPhoto.type && !allowedMimeTypes.has(podPhoto.type.toLowerCase())) {
      return NextResponse.json(
        {
          success: false,
          message: "Proof of delivery must be a JPEG, PNG, or WebP image.",
        },
        { status: 400 }
      );
    }

    const fileExt =
      podPhoto.name
        .split(".")
        .pop() || "jpg";

    const fileName =
      `${orderId}-${Date.now()}.${fileExt}`;

    const arrayBuffer =
      await podPhoto.arrayBuffer();

    const { error: uploadError } =
      await supabase.storage
        .from("pod")
        .upload(
          fileName,
          Buffer.from(arrayBuffer),
          {
            contentType:
              podPhoto.type || "image/jpeg",
            upsert: true,
          }
        );

    if (uploadError) {
      console.error(
        "[DRIVER_DELIVER][POD_UPLOAD]",
        uploadError
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Unable to upload proof of delivery.",
        },
        {
          status: 500,
        }
      );
    }

    const { data } =
      supabase.storage
        .from("pod")
        .getPublicUrl(fileName);

    podPhotoUrl =
      data.publicUrl;
  }

  const rate =
    Number(order.rate_per_kg ?? 0);

  const advanceRequired =
    Number(
      order.advance_required ??
      order.advance_amount ??
      0
    );

  const advancePaymentStatus =
    String(
      order.advance_payment_status ?? ""
    ).toLowerCase();

  const advancePaid =
    advancePaymentStatus === "paid"
      ? Number(
          order.advance_amount ??
          advanceRequired
        )
      : 0;

  const financials =
    calculateOrderFinancials({
      requestedWeight:
        Number(
          order.requested_weight ?? 0
        ),
      actualWeight,
      ratePerKg: rate,
      advanceRequired,
      advancePaid,
      cashReceived,
      upiReceived,
    });

  const finalBill =
    financials.finalAmount ?? 0;

  const deliveredAt =
    new Date().toISOString();

  const { data: updatedOrder, error: updateError } =
    await supabase
      .from("orders")
      .update({
        status: "delivered",

        actual_weight:
          actualWeight,

        final_amount:
          finalBill,

        final_bill_amount:
          finalBill,

        cash_received:
          financials.cashReceived,

        upi_received:
          financials.upiReceived,

        total_paid:
          financials.totalPaid,

        balance_due:
          financials.balanceDue,

        payment_status:
          financials.paymentStatus,

        payment_mode:
          paymentMode,

        upi_transaction_id:
          upiTransactionId,

        payment_collected_by:
          driver.name,

        payment_collected_at:
          deliveredAt,

        delivery_notes:
          deliveryNotes,

        delivered_at:
          deliveredAt,

        pod_photo_url:
          podPhotoUrl,

        pod_uploaded_at:
          podPhotoUrl
            ? deliveredAt
            : null,
      })
      .eq("id", orderId)
      .eq("assigned_driver", driver.name)
      .select("id, order_number, status, assigned_driver")
      .maybeSingle();

  if (updateError) {
    console.error(
      "[DRIVER_DELIVER][UPDATE]",
      updateError
    );

    return NextResponse.json(
      {
        success: false,
        message: updateError.message,
      },
      {
        status: 500,
      }
    );
  }

  if (!updatedOrder) {
    return NextResponse.json(
      {
        success: false,
        message:
          "Delivery could not be completed because the order assignment changed.",
      },
      {
        status: 409,
      }
    );
  }

  // Record delivery in order status history (non-blocking if table insert fails).
  await supabase
    .from("order_status_history")
    .insert({
      order_id: orderId,
      status: "delivered",
      remarks: `Delivered by ${driver.name}. Actual weight: ${actualWeight} kg.`,
    })
    .then(() => undefined, () => undefined);

  return NextResponse.redirect(
    new URL("/driver", request.url),
    303
  );
}


