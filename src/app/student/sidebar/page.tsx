"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  UserCircle,
  ClipboardList,
  BookOpen,
  CreditCard,
  BarChart2,
  LogOut,
} from "lucide-react";

export default function StudentSidebar() {
  const router = useRouter();
  const pathname = usePathname();

  const [student, setStudent] = useState<any>(null);

  useEffect(() => {
    const savedStudent = localStorage.getItem("student");
    if (savedStudent) {
      setStudent(JSON.parse(savedStudent));
    }
  }, []);

  const logout = () => {
    localStorage.removeItem("student_token");
    localStorage.removeItem("student");
    localStorage.removeItem("role");

    router.push("/student/login");
  };

  const MenuItem = ({
    label,
    icon: Icon,
    href,
  }: {
    label: string;
    icon: any;
    href: string;
  }) => {
    const active = pathname === href;

    return (
      <div
        onClick={() => router.push(href)}
        className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition ${
          active
            ? "bg-indigo-600 text-white"
            : "text-gray-700 hover:bg-gray-100"
        }`}
      >
        <Icon size={20} />
        <span>{label}</span>
      </div>
    );
  };

  return (
    <div className="h-screen w-64 bg-white border-r shadow-sm p-5 flex flex-col">
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-2xl font-bold text-indigo-600">Syntra</h1>
        <p className="text-gray-500 text-sm mt-1">Student Panel</p>
      </div>

      {/* Student Info */}
      {student && (
        <div className="mb-10 p-3 bg-gray-50 rounded-lg">
          <p className="font-semibold">{student.name}</p>
          <p className="text-sm text-gray-500">{student.email}</p>
        </div>
      )}

      {/* Menu */}
      <div className="flex-1 space-y-2">
        <MenuItem
          label="Dashboard"
          icon={LayoutDashboard}
          href="/student/dashboard"
        />

        <MenuItem
          label="My Profile"
          icon={UserCircle}
          href="/student/profile"
        />

        <MenuItem
          label="timetable"
          icon={ClipboardList}
          href="/student/timetable"
        />

        <MenuItem label="attendance" icon={BookOpen} href="/student/attendance" />

        <MenuItem label="Fees" icon={CreditCard} href="/student/fees" />

        <MenuItem label="Results" icon={BarChart2} href="/student/results" />
      </div>

      {/* Logout */}
      <button
        onClick={logout}
        className="mt-4 flex items-center gap-3 p-3 w-full text-red-600 hover:bg-red-100 rounded-lg transition"
      >
        <LogOut size={20} /> Logout
      </button>
    </div>
  );
}
