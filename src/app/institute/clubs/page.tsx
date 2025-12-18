// app/institute/clubs/page.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import Sidebar from "../sidebar/page";

// ----------------------------- Types -----------------------------
type Club = {
  id: string;
  name: string;
  code?: string;
  faculty_incharge?: { id: string; name?: string; email?: string } | null;
  members_count?: number;
  pending_requests_count?: number;
  status?: "active" | "inactive";
  created_at?: string;
};

// ----------------------------- API wrapper -----------------------------
async function api<T>(url: string, method = "GET", body: any = null): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("institute_token") : null;
  const BACKEND = "http://localhost:8000";

  const res = await fetch(BACKEND + url, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: token ? `Bearer ${token}` : "",
    },
    body: body ? JSON.stringify(body) : null,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`${res.status} ${text}`);
  }
  return res.json();
}

// ----------------------------- Component -----------------------------
export default function InstituteClubsPage() {
  const [clubs, setClubs] = useState<Club[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");

  const [page, setPage] = useState(1);
  const PAGE_SIZE = 12;

  const [deactivateTarget, setDeactivateTarget] = useState<Club | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);

  // Load Clubs
  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);

    api<Club[]>("/api/institute/clubs")
      .then((data) => {
        if (!mounted) return;
        const normalized = data.map((c: any) => ({
          id: c.id ?? c._id ?? String(c._id ?? ""),
          name: c.name,
          code: c.code,
          faculty_incharge: c.faculty_incharge ?? null,
          members_count: c.members_count ?? 0,
          pending_requests_count: c.pending_requests_count ?? 0,
          status: (c.status ?? "active") as "active" | "inactive",
          created_at: c.created_at ?? c.createdAt,
        }));
        setClubs(normalized);
      })
      .catch((e) => {
        console.error("Failed to fetch clubs", e);
        setError("Failed to load clubs. Please check network / auth.");
      })
      .finally(() => mounted && setLoading(false));

    return () => {
      mounted = false;
    };
  }, []);

  // Filtered List
  const filtered = useMemo(() => {
    let list = clubs;
    if (statusFilter !== "all") list = list.filter((c) => c.status === statusFilter);
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          (c.code ?? "").toLowerCase().includes(q) ||
          (c.faculty_incharge?.name ?? "").toLowerCase().includes(q)
      );
    }
    return list;
  }, [clubs, query, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function resetPagination() {
    setPage(1);
  }

  // ----------------------------- ACTIVATE CLUB -----------------------------
  async function activateClub(id: string) {
    setProcessingId(id);
    setClubs((prev) => prev.map((c) => (c.id === id ? { ...c, status: "active" } : c)));

    try {
      await api(`/api/institute/clubs/${encodeURIComponent(id)}/activate`, "POST");
      alert("Club activated.");
    } catch (e: any) {
      console.error("Activation failed", e);
      alert("Failed to activate: " + e.message);
    } finally {
      setProcessingId(null);
    }
  }

  // ----------------------------- DEACTIVATE CLUB -----------------------------
  async function confirmDeactivate() {
    if (!deactivateTarget) return;
    const id = deactivateTarget.id;

    setProcessingId(id);
    setClubs((prev) => prev.map((c) => (c.id === id ? { ...c, status: "inactive" } : c)));

    try {
      await api(`/api/institute/clubs/${encodeURIComponent(id)}/deactivate`, "POST");
      alert(`Club "${deactivateTarget.name}" deactivated.`);
    } catch (e: any) {
      console.error("Deactivate failed", e);
      alert("Failed to deactivate club: " + e.message);
      setClubs((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status: deactivateTarget.status ?? "active" } : c))
      );
    } finally {
      setProcessingId(null);
      setDeactivateTarget(null);
    }
  }

  useEffect(() => resetPagination(), [query, statusFilter]);

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <main className="flex-1 p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-semibold">Clubs Management</h1>
            <p className="text-sm text-gray-500">View, edit, activate, deactivate clubs.</p>
          </div>

          <button
            onClick={() => (window.location.href = "/institute/clubs/create")}
            className="px-4 py-2 bg-green-600 text-white rounded"
          >
            + Create Club
          </button>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 mb-4">
          <input
            placeholder="Search clubs..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="border p-2 rounded w-full max-w-sm"
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="border p-2 rounded"
          >
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {/* Table */}
        <div className="bg-white shadow rounded overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3">Club</th>
                <th className="p-3">Code</th>
                <th className="p-3">Faculty</th>
                <th className="p-3 text-center">Members</th>
                <th className="p-3 text-center">Pending</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>

            <tbody>
              {pageItems.map((c) => (
                <tr key={c.id} className="border-t">
                  <td className="p-3">{c.name}</td>
                  <td className="p-3">{c.code ?? "-"}</td>
                  <td className="p-3">{c.faculty_incharge?.name ?? "—"}</td>
                  <td className="p-3 text-center">{c.members_count ?? 0}</td>
                  <td className="p-3 text-center">{c.pending_requests_count ?? 0}</td>

                  <td className="p-3 text-center">
                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        c.status === "active"
                          ? "bg-green-100 text-green-600"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {c.status}
                    </span>
                  </td>

                  <td className="p-3 text-right space-x-2">
                    <button
                      className="px-3 py-1 bg-blue-600 text-white rounded text-sm"
                      onClick={() => (window.location.href = `/institute/clubs/${c.id}`)}
                    >
                      View
                    </button>

                    <button
                      className="px-3 py-1 bg-yellow-500 text-white rounded text-sm"
                      onClick={() => (window.location.href = `/institute/clubs/${c.id}/edit`)}
                    >
                      Edit
                    </button>

                    {/* Deactivate */}
                    {c.status === "active" && (
                      <button
                        className="px-3 py-1 bg-red-600 text-white rounded text-sm"
                        onClick={() => setDeactivateTarget(c)}
                        disabled={processingId === c.id}
                      >
                        {processingId === c.id ? "Processing..." : "Deactivate"}
                      </button>
                    )}

                    {/* Activate */}
                    {c.status === "inactive" && (
                      <button
                        className="px-3 py-1 bg-green-600 text-white rounded text-sm"
                        onClick={() => activateClub(c.id)}
                        disabled={processingId === c.id}
                      >
                        {processingId === c.id ? "Processing..." : "Activate"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Deactivate Modal */}
        {deactivateTarget && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded shadow w-full max-w-md">
              <h3 className="text-lg font-semibold mb-2">Deactivate Club</h3>
              <p>
                Are you sure you want to deactivate{" "}
                <strong>{deactivateTarget.name}</strong>?
              </p>

              <div className="flex justify-end gap-3 mt-4">
                <button className="px-4 py-2 bg-gray-300 rounded" onClick={() => setDeactivateTarget(null)}>
                  Cancel
                </button>

                <button
                  className="px-4 py-2 bg-red-600 text-white rounded"
                  onClick={confirmDeactivate}
                >
                  Deactivate
                </button>
              </div>
            </div>
          </div>
        )}

        {error && <p className="text-red-600 mt-4">{error}</p>}
      </main>
    </div>
  );
}
