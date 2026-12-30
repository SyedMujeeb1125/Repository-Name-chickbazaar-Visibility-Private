import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  getLoggedInRetailerMobile,
  getMobileAuthenticatedRetailer,
} from "@/lib/retailer";
import { getInvoices } from "@/lib/storage";
import { supabase } from "@/lib/supabase";

export async function GET(
  request: Request,
  { params }: {
    params: Promise<{ id: string }>
  }
) {
  const admin = await isAdminAuthenticated();
  const retailerMobile =
    getMobileAuthenticatedRetailer(request) ||
    (await getLoggedInRetailerMobile());

  if (!admin && !retailerMobile) {
    return NextResponse.json(
      { message: "Unauthorized." },
      { status: 401 }
    );
  }

  const { id } = await params;

  const invoices = await getInvoices();

  const invoice = invoices.find(
    (i: any) => i.id === id
  );

  if (!invoice) {
    return NextResponse.json(
      { message: "Invoice not found" },
      { status: 404 }
    );
  }

  if (!admin) {
    const { data: retailer } = await supabase
      .from("retailers")
      .select("id")
      .eq("mobile", retailerMobile!)
      .maybeSingle();

    const ownsById = retailer?.id && invoice.retailer_id === retailer.id;
    const ownsByMobile =
      invoice.retailer_mobile && invoice.retailer_mobile === retailerMobile;

    if (!ownsById && !ownsByMobile) {
      return NextResponse.json(
        { message: "Forbidden." },
        { status: 403 }
      );
    }
  }

  const content = `
CHICKBAZAAR
FruitGlobe International Pvt Ltd

Invoice Number:
${invoice.invoice_number}

Retailer:
${invoice.retailer_name}

Order:
${invoice.order_number}

Amount:
₹${invoice.amount}

Date:
${new Date(
  invoice.created_at
).toLocaleDateString()}
`;

  return new NextResponse(
    content,
    {
      headers: {
        "Content-Type":
          "text/plain",
        "Content-Disposition":
          `attachment; filename=${invoice.invoice_number}.txt`
      }
    }
  );
}