"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Menu, X } from "lucide-react";
import { useState, type ReactNode } from "react";

type NavGroup = {
  heading: string;
  items: { label: string; href: string }[];
};

const NAV_GROUPS: NavGroup[] = [
  {
    heading: "Control Tower",
    items: [
      { label: "Executive Overview", href: "/admin" },
      { label: "Live Marketplace", href: "/admin/marketplace" },
      { label: "Ecosystem Hub", href: "/admin/ecosystem" },
    ],
  },
  {
    heading: "Supply & Demand",
    items: [
      { label: "Daily Rate", href: "/admin/rates" },
      { label: "Orders", href: "/admin/orders" },
      { label: "Farm Partners", href: "/admin/farms" },
      { label: "Inventory", href: "/admin/inventory" },
      { label: "Planning", href: "/admin/planning" },
      { label: "Allocation", href: "/admin/allocation" },
      { label: "Demand vs Supply", href: "/admin/demand-supply" },
    ],
  },
  {
    heading: "Network & Fleet",
    items: [
      { label: "Retailers", href: "/admin/retailers" },
      { label: "Zones", href: "/admin/zones" },
      { label: "Vehicles", href: "/admin/vehicles" },
      { label: "Delivery Ops", href: "/admin/delivery" },
      { label: "Driver Assignment", href: "/admin/driver-assignment" },
    ],
  },
  {
    heading: "Finance & Access",
    items: [
      { label: "Outstanding", href: "/admin/outstanding" },
      { label: "Collections", href: "/admin/collections" },
      { label: "Invoices", href: "/admin/invoices" },
      { label: "Settlement", href: "/admin/settlement" },
      { label: "Users", href: "/admin/users" },
    ],
  },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "";
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Keep /admin/login clean without the sidebar chrome.
  if (pathname === "/admin/login") {
    return <div className="min-h-screen bg-slate-50">{children}</div>;
  }

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-slate-50 lg:flex-row">
      {/* Mobile top bar */}
      <div className="flex items-center justify-between bg-navy px-4 py-3 text-white lg:hidden">
        <span className="text-sm font-extrabold tracking-wide">ChickBazaar Admin</span>
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-md border border-white/20 p-1.5"
          aria-label="Toggle admin menu"
        >
          {mobileOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          mobileOpen ? "flex" : "hidden"
        } w-full shrink-0 flex-col justify-between bg-navy text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64`}
      >
        <div className="flex-1 overflow-y-auto p-4">
          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            className="mb-4 flex items-center gap-2 rounded-lg bg-white px-3 py-2"
          >
            <Image
              src="/logo.png"
              alt="ChickBazaar"
              width={180}
              height={40}
              className="h-7 w-auto"
            />
          </Link>

          <div className="mb-4 rounded-lg bg-white/10 px-3 py-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-orange">
              Admin Control Tower
            </p>
            <p className="mt-0.5 text-xs text-white/75">Ecosystem Management</p>
          </div>

          <nav className="space-y-5">
            {NAV_GROUPS.map((group) => (
              <div key={group.heading}>
                <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-white/45">
                  {group.heading}
                </p>
                <div className="grid gap-0.5">
                  {group.items.map((item) => {
                    const active = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                          active
                            ? "bg-orange/20 text-orange"
                            : "text-white/80 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        <div className="border-t border-white/15 p-4">
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-sm font-semibold text-white/90 transition hover:bg-white/10"
          >
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1 p-5 sm:p-8">{children}</div>
    </div>
  );
}
