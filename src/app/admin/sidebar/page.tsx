"use client";

import {
  Home,
  Building,
  Clock,
  LogOut,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AdminSidebar() {
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem("token"); // remove admin JWT
    router.push("/admin/login");
  };

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 text-white flex flex-col">
        {/* Title */}
        <div className="p-4 text-2xl font-bold border-b border-gray-700">
          Admin Panel
        </div>

        {/* Menu */}
        <nav className="flex-1 p-4 space-y-2">
          
          {/* Dashboard */}
          <Link
            href="/admin/dashboard"
            className="flex items-center gap-2 p-2 rounded hover:bg-gray-700"
          >
            <Home size={20} /> Dashboard
          </Link>

          {/* Pending Institutions */}
          <Link
            href="/admin/institutions/pending"
            className="flex items-center gap-2 p-2 rounded hover:bg-gray-700"
          >
            <Clock size={20} /> Pending Institutions
          </Link>

         

          {/* All Institutions (optional general list) */}
          <Link
            href="/admin/institutions"
            className="flex items-center gap-2 p-2 rounded hover:bg-gray-700"
          >
            <Building size={20} /> All Institutions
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
