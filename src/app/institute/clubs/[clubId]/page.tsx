"use client";

import React, { useEffect, useState } from "react";
import Sidebar from "../../sidebar/page";
import { useParams, useRouter } from "next/navigation";

async function api<T>(url: string, method = "GET", body: any = null): Promise<T> {
  const BACKEND = "http://localhost:8000";
  const token = localStorage.getItem("institute_token");

  const res = await fetch(BACKEND + url, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: token ? `Bearer ${token}` : "",
    },
    body: body ? JSON.stringify(body) : null,
  });

  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// -----------------------------------------------------
// TYPES
// -----------------------------------------------------

type ClubDetails = {
  id: string;
  name: string;
  code?: string;
  description?: string;
  status: string;
  faculty_incharge?: {
    id: string;
    name: string;
    email: string;
  } | null;
  members_count: number;
  pending_requests_count: number;
};

type Member = {
  student_id: string;
  student_name: string;
  role: string;
  joined_at: string;
};

type JoinRequest = {
  id: string;
  student_id: string;
  student_name: string;
  note?: string;
  created_at: string;
};

export default function ViewClubPage() {
  const { clubId } = useParams<{ clubId: string }>();
  const router = useRouter();

  const [club, setClub] = useState<ClubDetails | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [requests, setRequests] = useState<JoinRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [canApprove, setCanApprove] = useState(false); // NEW — RBAC flag

  // -----------------------------------------------------
  // LOAD DATA
  // -----------------------------------------------------
  useEffect(() => {
    async function load() {
      try {
        const clubData = await api<ClubDetails>(`/api/institute/clubs/${clubId}`);
        setClub(clubData);

        const membersData = await api<Member[]>(`/api/institute/clubs/${clubId}/members`);
        setMembers(membersData);

        // === TRY fetching join requests ===
        try {
          const reqs = await api<JoinRequest[]>(`/api/institute/clubs/${clubId}/join-requests`);
          setRequests(reqs);
          setCanApprove(true); // user is allowed
        } catch {
          // 403 Forbidden → Not allowed
          setRequests([]);
          setCanApprove(false);
        }
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [clubId]);

  // -----------------------------------------------------
  // ACTIVATE / DEACTIVATE CLUB
  // -----------------------------------------------------
  async function deactivateClub() {
    if (!confirm("Are you sure you want to deactivate this club?")) return;
    try {
      await api(`/api/institute/clubs/${clubId}/deactivate`, "POST");
      alert("Club deactivated.");
      router.push("/institute/clubs");
    } catch (e: any) {
      alert("Failed: " + e.message);
    }
  }

  async function activateClub() {
    try {
      await api(`/api/institute/clubs/${clubId}/activate`, "POST");
      alert("Club activated.");
      router.refresh();
    } catch (e: any) {
      alert("Failed: " + e.message);
    }
  }

  // -----------------------------------------------------
  // APPROVE / REJECT
  // -----------------------------------------------------
  async function respondRequest(requestId: string, action: "approve" | "reject") {
    try {
      await api(
        `/api/institute/clubs/${clubId}/join-requests/${requestId}/respond`,
        "POST",
        { action }
      );

      alert(`Request ${action}ed.`);

      const req = requests.find((r) => r.id === requestId)!;

      setRequests((prev) => prev.filter((r) => r.id !== requestId));

      if (action === "approve") {
        setMembers((prev) => [
          ...prev,
          {
            student_id: req.student_id,
            student_name: req.student_name,
            role: "member",
            joined_at: new Date().toISOString(),
          },
        ]);
      }
    } catch (e: any) {
      alert("Failed: " + e.message);
    }
  }

  // -----------------------------------------------------
  // RENDER
  // -----------------------------------------------------
  if (loading) return <div>Loading...</div>;
  if (!club) return <div>Club not found.</div>;

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 p-6 space-y-10">

        {/* CLUB HEADER */}
        <div>
          <h1 className="text-3xl font-semibold">{club.name}</h1>

          {club.faculty_incharge && (
            <p className="text-gray-600">
              Faculty In-Charge: 
              <strong> {club.faculty_incharge.name}</strong> ({club.faculty_incharge.email})
            </p>
          )}
        </div>

        {/* CLUB INFO */}
        <div className="bg-white p-6 rounded shadow max-w-2xl space-y-3">
          <p><strong>Code:</strong> {club.code ?? "—"}</p>
          <p><strong>Description:</strong> {club.description || "No description"}</p>

          <p>
            <strong>Status:</strong>
            <span
              className={`ml-2 px-2 py-1 rounded text-sm ${
                club.status === "active" ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-700"
              }`}
            >
              {club.status}
            </span>
          </p>
        </div>

        {/* ACTION BUTTONS */}
        <div className="flex gap-3">
          <button
            onClick={() => router.push(`/institute/clubs/${clubId}/edit`)}
            className="px-4 py-2 bg-blue-600 text-white rounded"
          >
            Edit
          </button>

          {club.status === "active" ? (
            <button
              onClick={deactivateClub}
              className="px-4 py-2 bg-red-600 text-white rounded"
            >
              Deactivate
            </button>
          ) : (
            <button
              onClick={activateClub}
              className="px-4 py-2 bg-green-600 text-white rounded"
            >
              Activate
            </button>
          )}
        </div>

        {/* MEMBERS */}
        <section className="max-w-3xl">
          <h2 className="text-xl font-semibold mb-3">Members ({members.length})</h2>

          <div className="bg-white rounded shadow p-4">
            {members.length === 0 ? (
              <p className="text-gray-500">No members yet.</p>
            ) : (
              <ul className="space-y-2">
                {members.map((m) => (
                  <li key={m.student_id} className="flex justify-between border-b pb-2">
                    <span>
                      {m.student_name}{" "}
                      <span className="text-gray-500 text-sm">({m.student_id})</span>
                    </span>
                    <span className="text-gray-600">{m.role}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* JOIN REQUESTS */}
        {canApprove ? (
          <section className="max-w-3xl">
            <h2 className="text-xl font-semibold mb-3">
              Join Requests ({requests.length})
            </h2>

            <div className="bg-white rounded shadow p-4 space-y-3">
              {requests.length === 0 ? (
                <p className="text-gray-500">No pending requests.</p>
              ) : (
                requests.map((req) => (
                  <div
                    key={req.id}
                    className="border p-3 rounded flex justify-between items-center"
                  >
                    <div>
                      <strong>{req.student_name}</strong>
                      <br />
                      <span className="text-sm text-gray-700">{req.student_id}</span>
                      <br />
                      <small className="text-gray-500">{req.note}</small>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => respondRequest(req.id, "approve")}
                        className="px-3 py-1 bg-green-600 text-white rounded"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => respondRequest(req.id, "reject")}
                        className="px-3 py-1 bg-red-600 text-white rounded"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        ) : (
          <p className="text-gray-500 italic">You do not have permission to view join requests.</p>
        )}
      </main>
    </div>
  );
}
  