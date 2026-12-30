export const dynamic = "force-dynamic";

import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/auth";
import { supabase } from "@/lib/supabase";

export default async function AdminPage() {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  const [
    { data: orders },
    { data: retailers },
    { data: farmPartners },
    { data: vehicles },
    { data: ledger },
  ] = await Promise.all([
    supabase.from("orders").select("*"),
    supabase.from("retailers").select("*"),
    supabase.from("farm_partners").select("*"),
    supabase.from("vehicles").select("*"),
    supabase.from("retailer_ledger").select("*"),
  ]);

  const today = new Date().toISOString().split("T")[0];
  const allOrders = orders ?? [];
  const allRetailers = retailers ?? [];
  const allFarms = farmPartners ?? [];

  const totalOrders = allOrders.length;
  const todaysOrders = allOrders.filter(
    (o: any) => o.created_at && o.created_at.startsWith(today)
  ).length;
  const deliveredOrders = allOrders.filter(
    (o: any) => o.status === "delivered" || o.status === "completed"
  ).length;
  const pendingDeliveries = allOrders.filter(
    (o: any) =>
      o.status === "confirmed" ||
      o.status === "procured" ||
      o.status === "dispatched" ||
      o.status === "out_for_delivery"
  ).length;

  const totalRevenue = allOrders.reduce(
    (sum: number, o: any) => sum + Number(o.final_amount ?? 0),
    0
  );
  const todaysRevenue = allOrders
    .filter((o: any) => o.created_at && o.created_at.startsWith(today))
    .reduce((sum: number, o: any) => sum + Number(o.final_amount ?? 0), 0);

  const ledgerOutstanding = (ledger ?? []).reduce(
    (sum: number, row: any) =>
      sum + Number(row.debit ?? 0) - Number(row.credit ?? 0),
    0
  );
  const totalCollected = (ledger ?? []).reduce(
    (sum: number, row: any) => sum + Number(row.credit ?? 0),
    0
  );

  const pendingRetailers = allRetailers.filter((r: any) => r.status === "new").length;
  const pendingFarms = allFarms.filter((f: any) => f.status === "new").length;
  const activeVehicles = (vehicles ?? []).filter((v: any) => Boolean(v.vehicle_number)).length;

  const recentOrders = [...allOrders]
    .sort(
      (a: any, b: any) =>
        new Date(b.created_at ?? 0).getTime() - new Date(a.created_at ?? 0).getTime()
    )
    .slice(0, 6);

  const kpis = [
    { label: "Total Orders", value: totalOrders.toLocaleString("en-IN"), tone: "text-navy" },
    { label: "Today's Orders", value: todaysOrders.toLocaleString("en-IN"), tone: "text-orange" },
    { label: "Pending Delivery", value: pendingDeliveries.toLocaleString("en-IN"), tone: "text-amber-600" },
    { label: "Delivered", value: deliveredOrders.toLocaleString("en-IN"), tone: "text-emerald-700" },
    { label: "Total Revenue", value: `₹${totalRevenue.toLocaleString("en-IN")}`, tone: "text-navy" },
    { label: "Today's Revenue", value: `₹${todaysRevenue.toLocaleString("en-IN")}`, tone: "text-emerald-700" },
    { label: "Collected (Ledger)", value: `₹${totalCollected.toLocaleString("en-IN")}`, tone: "text-emerald-700" },
    { label: "Outstanding (Ledger)", value: `₹${ledgerOutstanding.toLocaleString("en-IN")}`, tone: "text-red-600" },
  ];

  const shortcuts = [
    { label: "Marketplace Control Tower", href: "/admin/marketplace", highlight: true },
    { label: "Manage Orders", href: "/admin/orders" },
    { label: "Manage Retailers", href: "/admin/retailers" },
    { label: "Manage Farms", href: "/admin/farms" },
    { label: "Daily Rate", href: "/admin/rates" },
    { label: "Procurement & Planning", href: "/admin/planning" },
    { label: "Outstanding & Collections", href: "/admin/outstanding" },
    { label: "Invoices & Settlement", href: "/admin/invoices" },
    { label: "Vehicles & Delivery", href: "/admin/vehicles" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange">
            Executive Overview
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-navy">
            Admin Dashboard
          </h1>
        </div>
        <Link
          href="/admin/marketplace"
          className="rounded-lg bg-navy px-4 py-2.5 text-sm font-bold text-white transition hover:bg-navy/90"
        >
          Open Marketplace Control Tower →
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {kpi.label}
            </p>
            <p className={`mt-2 text-2xl font-extrabold ${kpi.tone}`}>{kpi.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase text-slate-500">Retailers</p>
          <p className="mt-2 text-2xl font-extrabold text-navy">{allRetailers.length}</p>
          <p className="mt-1 text-xs text-slate-500">{pendingRetailers} pending approval</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase text-slate-500">Partner Farms</p>
          <p className="mt-2 text-2xl font-extrabold text-navy">{allFarms.length}</p>
          <p className="mt-1 text-xs text-slate-500">{pendingFarms} pending approval</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase text-slate-500">Active Vehicles</p>
          <p className="mt-2 text-2xl font-extrabold text-navy">{activeVehicles}</p>
          <p className="mt-1 text-xs text-slate-500">Registered in fleet</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {shortcuts.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`rounded-xl border px-5 py-4 text-sm font-bold transition ${
              item.highlight
                ? "border-orange/40 bg-orange/5 text-navy hover:bg-orange/10"
                : "border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-extrabold text-navy">Recent Orders</h2>
        {recentOrders.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">No orders found.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2 pr-4">Order</th>
                  <th className="py-2 pr-4">Shop</th>
                  <th className="py-2 pr-4">Birds</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order: any) => (
                  <tr key={order.id} className="border-b border-slate-100 last:border-0">
                    <td className="py-3 pr-4 font-semibold text-navy">
                      {order.order_number ?? order.id}
                    </td>
                    <td className="py-3 pr-4 text-slate-600">{order.shop_name}</td>
                    <td className="py-3 pr-4 font-semibold">
                      {Number(order.birds ?? 0).toLocaleString("en-IN")}
                    </td>
                    <td className="py-3 capitalize text-slate-600">
                      {String(order.status ?? "").replace("_", " ")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
