"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";

export type DirectoryRow = {
  id: string;
  collection: "farmPartners" | "retailers" | "crmAccounts" | "users";
  primaryName: string;
  secondaryName: string;
  mobile: string;
  email: string;
  location: string;
  meta: string;
  status: string;
};

type Props = {
  title: string;
  eyebrow: string;
  subtitle: string;
  rows: DirectoryRow[];
  statusOptions: { key: string; label: string }[];
  actionable?: boolean;
  metaColumnLabel?: string;
};

const STATUS_BADGE: Record<string, string> = {
  active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  new: "bg-amber-50 text-amber-700 border-amber-200",
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  blocked: "bg-red-50 text-red-700 border-red-200",
  rejected: "bg-slate-100 text-slate-600 border-slate-200",
  suspended: "bg-red-50 text-red-700 border-red-200",
};

export function AdminDirectoryClient({
  title,
  eyebrow,
  subtitle,
  rows: initialRows,
  statusOptions,
  actionable = false,
  metaColumnLabel = "Details",
}: Props) {
  const [rows, setRows] = useState(initialRows);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: rows.length };
    for (const r of rows) {
      const k = r.status.toLowerCase();
      map[k] = (map[k] ?? 0) + 1;
    }
    return map;
  }, [rows]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (statusFilter !== "all" && r.status.toLowerCase() !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        r.primaryName.toLowerCase().includes(q) ||
        r.secondaryName.toLowerCase().includes(q) ||
        r.mobile.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.location.toLowerCase().includes(q) ||
        r.meta.toLowerCase().includes(q)
      );
    });
  }, [rows, search, statusFilter]);

  const handleStatusUpdate = async (
    row: DirectoryRow,
    nextStatus: "approved" | "rejected" | "blocked"
  ) => {
    if (row.collection !== "farmPartners" && row.collection !== "retailers") return;
    setBusyId(row.id);
    try {
      const formData = new FormData();
      formData.append("collection", row.collection);
      formData.append("id", row.id);
      formData.append("status", nextStatus);

      const res = await fetch("/api/admin/status", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        setRows((prev) =>
          prev.map((item) =>
            item.id === row.id ? { ...item, status: nextStatus } : item
          )
        );
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange">
          {eyebrow}
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-navy">{title}</h1>
        <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statusOptions.slice(0, 4).map((opt) => (
          <button
            key={opt.key}
            type="button"
            onClick={() => setStatusFilter(opt.key)}
            className={`rounded-xl border bg-white p-5 text-left shadow-sm transition ${
              statusFilter === opt.key
                ? "border-orange ring-1 ring-orange/30"
                : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
              {opt.label}
            </p>
            <p className="mt-2 text-3xl font-extrabold text-navy">
              {counts[opt.key] ?? 0}
            </p>
          </button>
        ))}
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, owner, mobile, email, location..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-orange focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {statusOptions.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setStatusFilter(opt.key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                statusFilter === opt.key
                  ? "bg-navy text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {opt.label} ({counts[opt.key] ?? 0})
            </button>
          ))}
        </div>
      </div>

      {/* Premium Data Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Business / Name</th>
                <th className="px-5 py-3.5">Contact</th>
                <th className="px-5 py-3.5">Location</th>
                <th className="px-5 py-3.5">{metaColumnLabel}</th>
                <th className="px-5 py-3.5">Status</th>
                {actionable && <th className="px-5 py-3.5 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={actionable ? 6 : 5}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    No matching records found.
                  </td>
                </tr>
              ) : (
                filtered.map((row) => {
                  const statusKey = row.status.toLowerCase();
                  const badgeClass =
                    STATUS_BADGE[statusKey] ??
                    "bg-slate-100 text-slate-600 border-slate-200";
                  return (
                    <tr key={row.id} className="transition hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-navy">{row.primaryName || "—"}</p>
                        {row.secondaryName && (
                          <p className="text-xs text-slate-500">{row.secondaryName}</p>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-slate-800">{row.mobile || "—"}</p>
                        <p className="text-xs text-slate-500">{row.email || "—"}</p>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">{row.location || "—"}</td>
                      <td className="px-5 py-3.5 text-xs font-semibold text-slate-700">
                        {row.meta || "—"}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold capitalize ${badgeClass}`}
                        >
                          {row.status}
                        </span>
                      </td>
                      {actionable && (
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex gap-1.5">
                            {statusKey !== "approved" && (
                              <button
                                type="button"
                                disabled={busyId === row.id}
                                onClick={() => handleStatusUpdate(row, "approved")}
                                className="rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                              >
                                Approve
                              </button>
                            )}
                            {statusKey === "new" && (
                              <button
                                type="button"
                                disabled={busyId === row.id}
                                onClick={() => handleStatusUpdate(row, "rejected")}
                                className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                              >
                                Reject
                              </button>
                            )}
                            {statusKey === "approved" && (
                              <button
                                type="button"
                                disabled={busyId === row.id}
                                onClick={() => handleStatusUpdate(row, "blocked")}
                                className="rounded-md bg-red-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-50"
                              >
                                Block
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
