// src/app/student/attendance/page.tsx
"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "../sidebar/page"; // <-- your sidebar path

type SubjectSummary = {
  subject_id: string;
  subject_name?: string | null;
  presents: number;
  absents: number;
  lates: number;
  holidays: number;
  total_sessions: number;
  percent: number;
};

// ✅ UPDATED API WRAPPER WITH STUDENT TOKEN
async function api<T>(url: string, method = "GET", body: any = null): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("student_token") : null;

  const res = await fetch(url, {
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

export default function StudentAttendancePage() {
  const [subjects, setSubjects] = useState<SubjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    api<SubjectSummary[]>("/api/student/attendance/subjects")
      .then((d) => setSubjects(d))
      .catch((e) => {
        console.error("Failed to load subject attendance", e);
        if (String(e).includes("Not authenticated")) {
          router.push("/student/login"); // optional auto-redirect
        }
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <main className="flex-1 p-6">
        <h1 className="text-2xl font-semibold mb-4">Attendance — Subjects</h1>

        {loading ? (
          <div>Loading...</div>
        ) : subjects.length === 0 ? (
          <div>No attendance records available</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {subjects.map((s) => (
              <div key={s.subject_id} className="p-4 border rounded shadow">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="text-lg font-medium">{s.subject_name ?? s.subject_id}</div>
                    <div className="text-sm text-gray-500">
                      {s.presents} present • {s.absents} absent • {s.lates} late • {s.holidays} holiday
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xl font-semibold">{s.percent}%</div>
                    <div className="text-sm text-gray-500">({s.total_sessions})</div>
                  </div>
                </div>

                <div className="mt-4 flex justify-end">
                  <button
                    className="px-3 py-1 bg-blue-600 text-white rounded"
                    onClick={() => router.push(`/student/attendance/${s.subject_id}/calendar`)}
                  >
                    View Calendar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
