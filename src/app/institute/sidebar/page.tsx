"use client";

import {
  Home,
  Users,
  BookOpen,
  Settings,
  User,
  LogOut,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function InstituteSidebar() {
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem("token"); // Clear institute JWT
    localStorage.removeItem("institution");
    router.push("/institute/login");
  };

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 text-white flex flex-col">
        <div className="p-4 text-2xl font-bold border-b border-gray-700">
          Institute Panel
        </div>

        <nav className="flex-1 p-4 space-y-2">

          {/* Dashboard */}
          <Link
            href="/institute/dashboard"
            className="flex items-center gap-2 p-2 rounded hover:bg-gray-700"
          >
            <Home size={20} /> Dashboard
          </Link>

          {/* Profile */}
          <Link
            href="/institute/profile"
            className="flex items-center gap-2 p-2 rounded hover:bg-gray-700"
          >
            <User size={20} /> Profile
          </Link>

          {/* Teachers (future module) */}
          <Link
            href="/institute/manage-teachers"
            className="flex items-center gap-2 p-2 rounded hover:bg-gray-700"
          >
            <Users size={20} /> Teachers
          </Link>

          {/* Students (future module) */}
          <Link
            href="/institute/students/add"
            className="flex items-center gap-2 p-2 rounded hover:bg-gray-700"
          >
            <Users size={20} /> Students
          </Link>

          {/* Classes (future module) */}
          <Link
            href="/institute/students/"
            className="flex items-center gap-2 p-2 rounded hover:bg-gray-700"
          >
            <BookOpen size={20} /> View students
          </Link>

          {/* Settings (future) */}
          <Link
            href="/institute/masters"
            className="flex items-center gap-2 p-2 rounded hover:bg-gray-700"
          >
            <Settings size={20} /> Master
          </Link>
          

          {/* timetable */}
          <Link
            href="/institute/timetable"
            className="flex items-center gap-2 p-2 rounded hover:bg-gray-700"
          >
            <Settings size={20} /> Timetable
          </Link>

          {/* attendance */}
          <Link
            href="/institute/attendance"
            className="flex items-center gap-2 p-2 rounded hover:bg-gray-700"
          >
            <Settings size={20} /> Attendance
          </Link>


          <Link
            href="/institute/clubs"
            className="flex items-center gap-2 p-2 rounded hover:bg-gray-700"
          >
            <Settings size={20} /> Clubs
          </Link>
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-gray-700">
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-red-500 hover:text-red-600 transition"
          >
            <LogOut size={20} /> Logout
          </button>
        </div>
      </aside>
    </div>
  );
}
