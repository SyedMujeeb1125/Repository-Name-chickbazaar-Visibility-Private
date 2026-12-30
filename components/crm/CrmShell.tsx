"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, MapPin, Truck } from "lucide-react";
import type { ReactNode } from "react";
import { ROLE_META, type CrmSessionPayload } from "@/lib/crm-roles";

type NavItem = {
  label: string;
  href: string;
};

type Props = {
  session: CrmSessionPayload;
  navItems: NavItem[];
  children: ReactNode;
};

export function CrmShell({ session, navItems, children }: Props) {
  const router = useRouter();
  const meta = ROLE_META[session.role];

  const handleLogout = async () => {
    await fetch("/api/crm/logout", { method: "POST" });
    router.push(meta.loginPath);
    router.refresh();
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-100">
      <div className="mx-auto flex max-w-[1440px] flex-col lg:flex-row">
        <aside className="w-full shrink-0 bg-navy p-5 text-white lg:min-h-[calc(100vh-4rem)] lg:w-64">
          <div className="border-b border-white/15 pb-5">
            <span className="inline-block rounded-full bg-orange/20 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-orange">
              {meta.label} CRM
            </span>
            <p className="mt-3 text-lg font-extrabold leading-tight">
              {session.businessName}
            </p>
            <p className="mt-1 text-xs text-white/70">{session.ownerName}</p>
            <p className="mt-2 flex items-center gap-1.5 text-xs text-white/65">
              <MapPin size={12} /> {session.location ? `${session.location}, ` : ""}
              {session.city}
            </p>
            {session.vehicleNumber && (
              <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-orange">
                <Truck size={12} /> {session.vehicleNumber}
              </p>
            )}
          </div>

          <nav className="mt-5 grid gap-1.5">
            {navItems.map((item) => (
              <Link
                key={item.href + item.label}
                href={item.href}
                className="rounded-lg px-3 py-2.5 text-sm font-semibold text-white/85 transition hover:bg-white/10 hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/20 px-3 py-2.5 text-sm font-semibold text-white/90 transition hover:bg-white/10"
          >
            <LogOut size={15} /> Sign Out
          </button>
        </aside>

        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
