"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "../sidebar/page"; // or institute sidebar if available

export default function InstituteAdminDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [instData, setInstData] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem("inst_token");
    const data = localStorage.getItem("inst_data");

    if (!token || !data) {
      router.push("/institute/login");
      return;
    }

    try {
      setInstData(JSON.parse(data));
    } catch {
      setInstData(null);
    }

    setLoading(false);
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-700 dark:text-gray-300">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">

      {/* Sidebar */}
      <aside className="w-64 fixed h-full border-r border-gray-200 dark:border-gray-700">
        <Sidebar />
      </aside>

      {/* Main content */}
      <main className="flex-1 ml-64 p-8">
        <h1 className="text-4xl font-bold mb-6">
          Welcome, {instData?.contact_person || "Institute Admin"}
        </h1>

        <p className="mb-6 text-gray-700 dark:text-gray-300">
          <strong>Institution:</strong> {instData?.name}  
          <br />
          <strong>Email:</strong> {instData?.email}
          <br />
          <strong>Type:</strong> {instData?.type}
          <br />
          <strong>Status:</strong>{" "}
          <span
            className={
              instData?.status === "approved"
                ? "text-green-600"
                : "text-yellow-500"
            }
          >
            {instData?.status}
          </span>
        </p>

        {/* Dashboard main area */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded shadow max-w-4xl mb-8">
          <h2 className="text-2xl font-semibold mb-4">Dashboard Overview</h2>

          <p className="text-gray-700 dark:text-gray-300">
            This is your Institute Admin dashboard.  
            Manage teachers, students, classes, attendance, fee structure, and more (coming soon).
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl">
          
          {/* Teachers */}
          <div className="bg-white dark:bg-gray-800 p-4 rounded shadow">
            <h3 className="text-xl font-bold mb-2">Manage Teachers</h3>
            <p className="text-gray-600 dark:text-gray-300 text-sm">
              Add, edit, or remove teachers.
            </p>
          </div>

          {/* Students */}
          <div className="bg-white dark:bg-gray-800 p-4 rounded shadow">
            <h3 className="text-xl font-bold mb-2">Manage Students</h3>
            <p className="text-gray-600 dark:text-gray-300 text-sm">
              Manage student profiles and class assignments.
            </p>
          </div>

          {/* Attendance */}
          <div className="bg-white dark:bg-gray-800 p-4 rounded shadow">
            <h3 className="text-xl font-bold mb-2">View Attendance</h3>
            <p className="text-gray-600 dark:text-gray-300 text-sm">
              Track attendance for all classes.
            </p>
          </div>

          {/* RESET PASSWORD — NEW CARD */}
          <div
            onClick={() => router.push("/institute/reset-password")}
            className="bg-white dark:bg-gray-800 p-4 rounded shadow cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition"
          >
            <h3 className="text-xl font-bold mb-2 text-blue-600">Reset Password</h3>
            <p className="text-gray-600 dark:text-gray-300 text-sm">
              Change your account password securely.
            </p>
          </div>

        </div>
      </main>
    </div>
  );
}
