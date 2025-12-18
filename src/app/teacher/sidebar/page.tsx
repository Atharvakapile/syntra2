"use client";

import { Home, User, LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function TeacherSidebar() {
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem("teacher_token");
    localStorage.removeItem("teacher");
    router.push("/institute/login");
  };

  return (
    <aside className="w-64 h-screen bg-gray-900 text-white flex flex-col">
      <div className="p-4 text-2xl font-bold border-b border-gray-700">
        Teacher Panel
      </div>

      <nav className="flex-1 p-4 space-y-2">
        <Link
          href="/teacher/dashboard"
          className="flex items-center gap-2 p-2 rounded hover:bg-gray-700"
        >
          <Home size={20} /> Dashboard
        </Link>

        <Link
          href="/teacher/profile"
          className="flex items-center gap-2 p-2 rounded hover:bg-gray-700"
        >
          <User size={20} /> Profile
        </Link>
        <Link
          href="/teacher/timetable"
          className="flex items-center gap-2 p-2 rounded hover:bg-gray-700"
        >
          <User size={20} /> Timetable
        </Link>

        <Link
          href="/teacher/attendance"
          className="flex items-center gap-2 p-2 rounded hover:bg-gray-700"
        >
          <User size={20} /> Attendance
        </Link>
      </nav>

      <div className="p-4 border-t border-gray-700">
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-sm text-red-500 hover:text-red-600 transition"
        >
          <LogOut size={20} /> Logout
        </button>
      </div>
    </aside>
  );
}
