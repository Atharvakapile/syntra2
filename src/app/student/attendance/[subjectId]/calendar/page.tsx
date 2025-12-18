// src/app/student/attendance/[subjectId]/calendar/page.tsx
"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "../../../sidebar/page"; // your sidebar path

type CalDay = { date: string; status: string };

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

function monthYearKey(d: Date) {
  return { month: d.getMonth() + 1, year: d.getFullYear() };
}

export default function StudentAttendanceCalendar() {
  const router = useRouter();

  // Extract subjectId from URL
  const pathParts = typeof window !== "undefined" ? window.location.pathname.split("/") : [];
  const subjectId = pathParts[pathParts.indexOf("attendance") + 1] || "";

  const [current, setCurrent] = useState<Date>(() => new Date());
  const [days, setDays] = useState<CalDay[]>([]);
  const [loading, setLoading] = useState(true);

  const { month, year } = monthYearKey(current);

  useEffect(() => {
    setLoading(true);

    const url =
      `/api/student/attendance/calendar?subject_id=${encodeURIComponent(subjectId)}&month=${month}&year=${year}`;

    api<CalDay[]>(url)
      .then(setDays)
      .catch((e) => {
        console.error("Calendar fetch error", e);
        if (String(e).includes("Not authenticated")) {
          router.push("/student/login");
        }
        setDays([]);
      })
      .finally(() => setLoading(false));
  }, [subjectId, month, year]);

  function prevMonth() {
    const d = new Date(current.getFullYear(), current.getMonth() - 1, 1);
    setCurrent(d);
  }

  function nextMonth() {
    const d = new Date(current.getFullYear(), current.getMonth() + 1, 1);
    setCurrent(d);
  }

  // Build calendar grid
  const firstDay = new Date(current.getFullYear(), current.getMonth(), 1);
  const lastDay = new Date(current.getFullYear(), current.getMonth() + 1, 0);
  const blankStart = firstDay.getDay();

  const cells: { date?: string; status?: string }[] = [];

  for (let i = 0; i < blankStart; i++) cells.push({});

  for (let d = 1; d <= lastDay.getDate(); d++) {
    const dateStr = new Date(current.getFullYear(), current.getMonth(), d)
      .toISOString()
      .slice(0, 10);

    const found = days.find((dd) => dd.date === dateStr);
    cells.push({ date: dateStr, status: found ? found.status : "none" });
  }

  const renderStatusBadge = (status?: string) => {
    switch (status) {
      case "present":
        return <span className="inline-block w-3 h-3 rounded-full bg-green-600" />;
      case "absent":
        return <span className="inline-block w-3 h-3 rounded-full bg-red-600" />;
      case "late":
        return <span className="inline-block w-3 h-3 rounded-full bg-yellow-500" />;
      case "holiday":
        return <span className="inline-block w-3 h-3 rounded-full bg-gray-700" />;
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 p-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Attendance Calendar</h1>
          <div>
            <button className="px-3 py-1 mr-2 border rounded" onClick={prevMonth}>
              Prev
            </button>
            <button className="px-3 py-1 border rounded" onClick={nextMonth}>
              Next
            </button>
          </div>
        </div>

        <div className="mt-4">
          <div className="text-lg font-medium">
            {current.toLocaleString(undefined, { month: "long", year: "numeric" })}
          </div>

          {loading ? (
            <div className="mt-4">Loading calendar...</div>
          ) : (
            <div className="mt-4">
              <div className="grid grid-cols-7 gap-2 text-center text-sm">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                  <div key={d} className="font-medium">
                    {d}
                  </div>
                ))}

                {cells.map((cell, i) => (
                  <div key={i} className="min-h-[80px] border rounded p-2 flex flex-col justify-between">
                    {cell.date ? (
                      <>
                        <div className="text-xs text-gray-500">
                          {new Date(cell.date).getDate()}
                        </div>
                        <div className="flex justify-center items-center">
                          {renderStatusBadge(cell.status)}
                        </div>
                      </>
                    ) : null}
                  </div>
                ))}
              </div>

              <div className="mt-4">
                <div className="flex gap-3 items-center">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-green-600" /> Present
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-red-600" /> Absent
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-yellow-500" /> Late
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-gray-700" /> Holiday
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
