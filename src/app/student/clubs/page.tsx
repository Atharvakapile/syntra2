"use client";

import React, { useEffect, useState } from "react";
import Sidebar from "../sidebar/page";

type Club = {
  id: string;
  name: string;
  description?: string;
  status?: string;
  faculty_incharge_id?: string;
  is_member?: boolean;
  has_requested?: boolean;
};

async function api<T>(url: string, method = "GET", body: any = null): Promise<T> {
  const BACKEND = "http://localhost:8000";
  const token = localStorage.getItem("student_token");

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

export default function StudentClubsPage() {
  const [clubs, setClubs] = useState<Club[]>([]);
  const [loading, setLoading] = useState(true);
  const [joiningClubId, setJoiningClubId] = useState<string | null>(null);

  useEffect(() => {
    api<Club[]>("/api/institute/clubs/student/list")// Warning: Institute admin API also works for read-only
      .then((data: any[]) => {
        const formatted = data.map((c) => ({
          id: c.id ?? c._id,
          name: c.name,
          description: c.description ?? "",
          status: c.status,
          faculty_incharge_id: c.faculty_incharge_id,
          // student-specific flags later when we add check APIs
          is_member: false,
          has_requested: false,
        }));
        setClubs(formatted);
      })
      .finally(() => setLoading(false));
  }, []);

  // ----------------------- JOIN CLUB -----------------------
  async function joinClub(clubId: string) {
    setJoiningClubId(clubId);
    try {
      await api("/api/institute/clubs/join", "POST", { club_id: clubId });
      alert("Join request sent!");

      // update UI state
      setClubs((prev) =>
        prev.map((c) =>
          c.id === clubId ? { ...c, has_requested: true } : c
        )
      );
    } catch (e: any) {
      alert("Error: " + e.message);
    } finally {
      setJoiningClubId(null);
    }
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <main className="flex-1 p-6 space-y-6">
        <h1 className="text-2xl font-bold mb-3">Explore Clubs</h1>
        <p className="text-gray-600 mb-4">Join clubs and participate in activities.</p>

        {loading && <div>Loading clubs...</div>}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {clubs.map((c) => (
            <div key={c.id} className="bg-white p-5 rounded shadow space-y-3">
              <h2 className="text-xl font-semibold">{c.name}</h2>
              <p className="text-gray-600 text-sm">{c.description}</p>

              <div className="flex justify-between items-center">
                <button
                  onClick={() => (window.location.href = `/student/clubs/${c.id}`)}
                  className="px-4 py-2 bg-blue-600 text-white rounded"
                >
                  View
                </button>

                {/* JOIN BUTTON LOGIC */}
                {c.is_member ? (
                  <span className="text-green-600 font-medium">Member</span>
                ) : c.has_requested ? (
                  <span className="text-yellow-600 font-medium">Requested</span>
                ) : (
                  <button
                    onClick={() => joinClub(c.id)}
                    className="px-4 py-2 bg-green-600 text-white rounded"
                    disabled={joiningClubId === c.id}
                  >
                    {joiningClubId === c.id ? "Joining..." : "Join"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
