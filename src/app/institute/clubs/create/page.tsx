"use client";

import React, { useEffect, useState } from "react";
import Sidebar from "../../sidebar/page";
import { useRouter } from "next/navigation";

type Teacher = {
  id: string;
  name: string;
  email?: string;
};

// ----------------------------------------------
// REUSABLE API WRAPPER WITH PROPER TOKEN
// ----------------------------------------------
async function api<T>(url: string, method = "GET", body: any = null): Promise<T> {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("institute_token")
      : null;

  const res = await fetch("http://localhost:8000" + url, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: token ? `Bearer ${token}` : "",
    },
    body: body ? JSON.stringify(body) : null,
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || "API Error");
  }

  return res.json();
}

export default function CreateClubPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");

  const [facultyId, setFacultyId] = useState("");
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loadingTeachers, setLoadingTeachers] = useState(true);

  // ----------------------------------------------
  // Fetch Teachers on Mount
  // ----------------------------------------------
  useEffect(() => {
    api<Teacher[]>("/api/institute/teachers")
      .then((data) => {
        setTeachers(
          data.map((t) => ({
            id: (t as any).id ?? (t as any)._id,
            name: t.name,
            email: t.email,
          }))
        );
      })
      .catch((err) => {
        console.error("Error loading teachers:", err);
      })
      .finally(() => setLoadingTeachers(false));
  }, []);

  // ----------------------------------------------
  // Submit Handler
  // ----------------------------------------------
  async function submitClub() {
    if (!name) return alert("Club name is required.");

    const payload = {
      name,
      code: code || null,
      description,
      faculty_incharge_id: facultyId || null,
    };

    try {
      // ⭐ IMPORTANT: Backend requires trailing slash!
      await api("/api/institute/clubs/", "POST", payload);

      alert("Club created successfully!");
      router.push("/institute/clubs");
    } catch (e: any) {
      console.error("Create club error:", e.message);
      alert("Failed to create club: " + e.message);
    }
  }

  // ----------------------------------------------
  // UI
  // ----------------------------------------------
  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <main className="flex-1 p-6 space-y-6">
        <h1 className="text-2xl font-semibold">Create New Club</h1>

        <div className="bg-white p-6 rounded shadow space-y-4 max-w-xl">
          {/* Club Name */}
          <div>
            <label className="block font-medium mb-1">Club Name</label>
            <input
              className="border p-2 rounded w-full"
              placeholder="e.g. Robotics Club"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          {/* Club Code */}
          <div>
            <label className="block font-medium mb-1">Code (Optional)</label>
            <input
              className="border p-2 rounded w-full"
              placeholder="e.g. ROB-01"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </div>

          {/* Description */}
          <div>
            <label className="block font-medium mb-1">Description</label>
            <textarea
              className="border p-2 rounded w-full"
              placeholder="About this club..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
            />
          </div>

          {/* Faculty Incharge */}
          <div>
            <label className="block font-medium mb-1">
              Faculty Incharge (Optional)
            </label>

            {loadingTeachers ? (
              <div className="text-gray-500">Loading teachers...</div>
            ) : (
              <select
                className="border p-2 rounded w-full"
                value={facultyId}
                onChange={(e) => setFacultyId(e.target.value)}
              >
                <option value="">Select Faculty (Optional)</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} {t.email ? `(${t.email})` : ""}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Submit */}
          <div className="flex justify-end">
            <button
              className="px-5 py-2 bg-blue-600 text-white rounded"
              onClick={submitClub}
            >
              Create Club
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
