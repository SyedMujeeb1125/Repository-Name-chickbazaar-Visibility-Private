"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";

const publicNavItems = [
  { href: "/how-it-works", label: "How It Works" },
  { href: "/for-farmers", label: "For Farms" },
  { href: "/for-distributors", label: "For Distributors" },
  { href: "/for-retailers", label: "For Retailers" },
];

export function Header() {
  const pathname = usePathname();
  const [crmDashboard, setCrmDashboard] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch("/api/crm/me", { cache: "no-store" });
        const data = await res.json().catch(() => ({ authenticated: false, user: null }));
        if (data.authenticated && data.user?.role) {
          const map: Record<string, string> = {
            farm_owner: "/farm",
            distributor: "/distributor",
            wholesaler: "/wholesaler",
            retailer: "/retailer",
          };
          setCrmDashboard(map[data.user.role] ?? null);
        } else {
          setCrmDashboard(null);
        }
      } catch {
        setCrmDashboard(null);
      }
    };

    checkAuth();
    window.addEventListener("focus", checkAuth);
    return () => window.removeEventListener("focus", checkAuth);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" aria-label="ChickBazaar home" className="flex shrink-0 items-center">
          <Image
            src="/logo.png"
            alt="ChickBazaar"
            width={420}
            height={95}
            priority
            className="h-10 w-auto sm:h-11"
          />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
          {publicNavItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-orange/10 text-orange"
                    : "text-slate-700 hover:bg-slate-100 hover:text-navy"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          {crmDashboard ? (
            <Link
              href={crmDashboard}
              className="rounded-lg bg-navy px-4 py-2 text-sm font-bold text-white transition hover:bg-navy/90"
            >
              Open My Portal
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-4 py-2 text-sm font-semibold text-navy transition hover:bg-slate-100"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-orange px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-orange/90"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 text-navy lg:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label="Toggle navigation"
          aria-expanded={open}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <nav className="border-t border-slate-100 bg-white px-4 py-3 shadow-soft lg:hidden">
          <div className="mx-auto grid max-w-7xl gap-1">
            {publicNavItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`rounded-lg px-3 py-2.5 text-sm font-semibold ${
                  pathname === item.href
                    ? "bg-orange/10 text-orange"
                    : "text-slate-700"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
              {crmDashboard ? (
                <Link
                  href={crmDashboard}
                  onClick={() => setOpen(false)}
                  className="col-span-2 rounded-lg bg-navy px-4 py-2.5 text-center text-sm font-bold text-white"
                >
                  Open My Portal
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setOpen(false)}
                    className="rounded-lg border border-slate-200 px-4 py-2.5 text-center text-sm font-semibold text-navy"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setOpen(false)}
                    className="rounded-lg bg-orange px-4 py-2.5 text-center text-sm font-bold text-white"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
