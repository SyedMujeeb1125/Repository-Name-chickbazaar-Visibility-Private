"use client";

import Link from "next/link";
import Image from "next/image";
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
    <div className="flex min-h-screen w-full flex-col bg-slate-50 lg:flex-row">
      <aside className="flex w-full shrink-0 flex-col justify-between bg-navy text-white lg:sticky lg:top-0 lg:h-screen lg:w-64">
        <div className="p-5">
          <Link href="/" className="mb-6 flex items-center gap-2 rounded-lg bg-white px-3 py-2">
            <Image
              src="/logo.png"
              alt="ChickBazaar"
              width={180}
              height={40}
              className="h-8 w-auto"
            />
          </Link>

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

          <nav className="mt-5 grid gap-1">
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
        </div>

        <div className="border-t border-white/15 p-5">
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/20 px-3 py-2.5 text-sm font-semibold text-white/90 transition hover:bg-white/10"
          >
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
