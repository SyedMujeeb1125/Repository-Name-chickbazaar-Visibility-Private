"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";

const publicNavItems = [
  { href: "/", label: "Home" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/login/farm", label: "Farm" },
  { href: "/login/distributor", label: "Distributor" },
  { href: "/login/wholesaler", label: "Wholesaler" },
  { href: "/login/retailer", label: "Retailer" },
];

export function Header() {
  const pathname = usePathname();
  const [loggedIn, setLoggedIn] = useState(false);
  const [crmDashboard, setCrmDashboard] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const [legacyRes, crmRes] = await Promise.all([
          fetch("/api/auth/me", { cache: "no-store" }),
          fetch("/api/crm/me", { cache: "no-store" }),
        ]);
        const legacyData = await legacyRes.json().catch(() => ({ loggedIn: false }));
        const crmData = await crmRes.json().catch(() => ({ authenticated: false, user: null }));

        setLoggedIn(Boolean(legacyData.loggedIn) || Boolean(crmData.authenticated));
        if (crmData.authenticated && crmData.user?.role) {
          const map: Record<string, string> = {
            farm_owner: "/farm",
            distributor: "/distributor",
            wholesaler: "/wholesaler",
            retailer: "/retailer",
            admin: "/admin/marketplace",
          };
          setCrmDashboard(map[crmData.user.role] ?? "/login");
        } else {
          setCrmDashboard(null);
        }
      } catch {
        setLoggedIn(false);
        setCrmDashboard(null);
      }
    };

    checkAuth();
    window.addEventListener("focus", checkAuth);
    return () => window.removeEventListener("focus", checkAuth);
  }, [pathname]);

  const navItems = loggedIn
    ? [
        ...publicNavItems,
        { href: crmDashboard ?? "/dashboard", label: "My CRM" },
      ]
    : [
        ...publicNavItems,
        { href: "/login", label: "Login" },
        { href: "/register", label: "Register" },
      ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" aria-label="ChickBazaar home" className="flex items-center gap-2">
          <Image
            src="/logo.png"
            alt="ChickBazaar"
            width={420}
            height={95}
            priority
            className="h-auto w-auto max-h-14"
          />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-md px-3 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-orange/10 text-orange"
                    : "text-slate-700 hover:bg-slate-100 hover:text-navy"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <Link
            href="/admin/marketplace"
            className="ml-2 rounded-md bg-navy px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-navy/90"
          >
            Admin Portal
          </Link>

          {loggedIn && (
            <button
              onClick={() => {
                window.location.href = "/api/logout";
              }}
              className="rounded-md px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-red-600"
            >
              Logout
            </button>
          )}
        </nav>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-md border border-slate-200 text-navy lg:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label="Toggle navigation"
          aria-expanded={open}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <nav className="border-t border-slate-100 bg-white px-4 py-3 shadow-soft lg:hidden">
          <div className="mx-auto grid max-w-7xl gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`rounded-md px-3 py-3 text-sm font-semibold ${
                  pathname === item.href
                    ? "bg-orange/10 text-orange"
                    : "text-slate-700"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/admin/marketplace"
              onClick={() => setOpen(false)}
              className="mt-1 rounded-md bg-navy px-3 py-3 text-sm font-semibold text-white"
            >
              Admin Portal
            </Link>
            {loggedIn && (
              <button
                onClick={() => {
                  setOpen(false);
                  window.location.href = "/api/logout";
                }}
                className="rounded-md px-3 py-3 text-left text-sm font-semibold text-slate-700 hover:text-red-600"
              >
                Logout
              </button>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
