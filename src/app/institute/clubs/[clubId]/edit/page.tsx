"use client";

import React, { useEffect, useState } from "react";
import Sidebar from "../../../sidebar/page";
import { useParams, useRouter } from "next/navigation";

type Club = {
  id: string;
  name: string;
  code?: string;
  description?: string;
  faculty_incharge_id?: string | null;
  status?: string;
};

type Teacher = {
  id: string;
  name: string;
  email?: string;
};

async function api<T>(url: string, method = "GET", body: any = null): Promise<T> {
  const BACKEND = "http://localhost:8000";
  const token = localStorage.getItem("institute_token");

  const res = await fetch(BACKEND + url, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: body ? JSON.stringify(body) : null,
  });

  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export default function EditClubPage() {
  const { clubId } = useParams<{ clubId: string }>();
  const router = useRouter();

  const [club, setClub] = useState<Club | null>(null);
  const [loading, setLoading] = useState(true);

  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loadingTeachers, setLoadingTeachers] = useState(true);

  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [facultyId, setFacultyId] = useState("");

  // --------------------
  // Load Club Details
  // --------------------
  useEffect(() => {
    api<Club>(`/api/institute/clubs/${clubId}`)
      .then((data) => {
        setClub(data);
        setName(data.name);
        setCode(data.code ?? "");
        setDescription(data.description ?? "");
        setFacultyId(data.faculty_incharge_id ?? "");
      })
      .catch((err) => console.error("Error loading club", err))
      .finally(() => setLoading(false));
  }, [clubId]);

  // --------------------
  // Load Teachers
  // --------------------
  useEffect(() => {
    api<Teacher[]>(`/api/institute/teachers`)
      .then((data) => {
        const mapped = data.map((t: any) => ({
          id: t.id ?? t._id,
          name: t.name,
          email: t.email,
        }));
        setTeachers(mapped);
      })
      .catch((e) => console.error("Error fetching teachers", e))
      .finally(() => setLoadingTeachers(false));
  }, []);

  // --------------------
  // Save Changes
  // --------------------
  async function save() {
    try {
      await api(`/api/institute/clubs/${clubId}`, "PATCH", {
        name,
        code,
        description,
        faculty_incharge_id: facultyId || null,
      });

      alert("Club updated.");
      router.push(`/institute/clubs/${clubId}`);
    } catch (e: any) {
      alert("Error: " + e.message);
    }
  }

  if (loading) return <div>Loading...</div>;
  if (!club) return <div>Club not found.</div>;

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <main className="flex-1 p-6 space-y-6 max-w-xl">
        <h1 className="text-2xl font-semibold mb-4">Edit Club</h1>

        <div className="bg-white p-6 rounded shadow space-y-4">
          {/* Club Name */}
          <div>
            <label>Name</label>
            <input
              className="border p-2 rounded w-full"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          {/* Club Code */}
          <div>
            <label>Code</label>
            <input
              className="border p-2 rounded w-full"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </div>

          {/* Description */}
          <div>
            <label>Description</label>
            <textarea
              className="border p-2 rounded w-full"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
            />
          </div>

          {/* Faculty Incharge */}
          <div>
            <label>Faculty Incharge</label>

            {loadingTeachers ? (
              <div className="text-gray-500">Loading teachers...</div>
            ) : (
              <select
                className="border p-2 rounded w-full"
                value={facultyId}
                onChange={(e) => setFacultyId(e.target.value)}
              >
                <option value="">Select Faculty</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} {t.email ? `(${t.email})` : ""}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        <div className="flex gap-3">
          <button onClick={save} className="px-4 py-2 bg-blue-600 text-white rounded">
            Save
          </button>

          <button
            onClick={() => router.push(`/institute/clubs/${clubId}`)}
            className="px-4 py-2 bg-gray-300 rounded"
          >
            Cancel
          </button>
        </div>
      </main>
    </div>
  );
}
