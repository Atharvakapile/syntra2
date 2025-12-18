"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { Loader2 } from "lucide-react";
import StudentSidebar from "../sidebar/page";

const API = process.env.NEXT_PUBLIC_API_URL || "";
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function StudentTimetablePage() {
  const [loading, setLoading] = useState(false);
  const [entries, setEntries] = useState<any[]>([]);
  const [slots, setSlots] = useState<any[]>([]);

  const token =
    typeof window !== "undefined" ? localStorage.getItem("student_token") : null;

  const authHeader = {
    headers: { Authorization: token ? `Bearer ${token}` : "" },
  };

  useEffect(() => {
    if (!token) return;
    loadTimetable();
    loadSlots();
  }, [token]);

  async function loadSlots() {
    const res = await axios.get(`${API}/api/student/timetable/slots`, authHeader);
    setSlots(res.data || []);
  }

  async function loadTimetable() {
    try {
      setLoading(true);
      const { data } = await axios.get(
        `${API}/api/student/timetable/view`,
        authHeader
      );
      setEntries(data);
    } catch (err: any) {
      alert("Failed to load timetable: " + err?.response?.data?.detail);
    } finally {
      setLoading(false);
    }
  }

  // Build map: day -> slot -> entry
  const map: any = {};
  for (const d of DAYS) map[d] = {};
  for (const e of entries) map[e.day][String(e.slot_id)] = e;

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <StudentSidebar />

      {/* Main Content */}
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-semibold mb-6">My Timetable</h1>

        {loading ? (
          <div className="flex items-center gap-2">
            <Loader2 className="h-5 w-5 animate-spin" /> Loading…
          </div>
        ) : (
          <div className="bg-white shadow rounded p-4 overflow-auto">
            <div
              className="grid"
              style={{ gridTemplateColumns: `180px repeat(${DAYS.length}, 1fr)` }}
            >
              {/* Header */}
              <div className="p-2 border bg-gray-100 font-semibold">
                Slot / Day
              </div>
              {DAYS.map((d) => (
                <div
                  key={d}
                  className="p-2 border bg-gray-100 text-center font-semibold"
                >
                  {d}
                </div>
              ))}

              {/* Slot rows */}
              {slots.map((slot: any) => (
                <React.Fragment key={`slot-${slot.id}`}>
                  {/* Slot Info */}
                  <div className="p-2 border bg-white">
                    <div className="font-semibold">{slot.name}</div>
                    <div className="text-xs text-gray-500">
                      {slot.start_time} – {slot.end_time}
                    </div>
                  </div>

                  {/* Timetable Cells */}
                  {DAYS.map((day) => {
                    const entry = map[day]?.[String(slot.id)];
                    return (
                      <div
                        key={`slot-${slot.id}-day-${day}`}
                        className="p-2 border min-h-[60px]"
                      >
                        {entry ? (
                          <>
                            <div className="font-semibold text-sm">
{entry.subject_name ?? entry.subject_id ?? "—"}
                            </div>
                            <div className="text-xs text-gray-500">
                              {entry.classroom_name || ""}
                            </div>
                          </>
                        ) : (
                          <div className="text-gray-300">—</div>
                        )}
                      </div>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
