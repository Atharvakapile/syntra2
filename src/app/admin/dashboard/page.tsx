"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "../sidebar/page"; // Adjust path if your admin sidebar is elsewhere

export default function AdminDashboardPage() {
  const router = useRouter();

  useEffect(() => {
    // Example: Check if access token exists; redirect to login if not
    const token = localStorage.getItem("access_token");
    if (!token) {
      router.push("/admin/login");
    }
  }, [router]);

  return (
    <div className="min-h-screen flex bg-gray-100 dark:bg-gray-900">
      {/* Sidebar */}
      <aside className="w-64 fixed h-full border-r border-gray-200 dark:border-gray-700">
        <Sidebar />
      </aside>

      {/* Main content */}
      <main className="flex-1 ml-64 flex flex-col items-center justify-center p-6">
        <h1 className="text-4xl font-bold mb-4 text-gray-900 dark:text-gray-100">
          Admin Dashboard
        </h1>
        <p className="text-gray-700 dark:text-gray-300 mb-8">
          Welcome! You are logged in.
        </p>

        {/* Add your dashboard content here */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded shadow-md w-full max-w-4xl">
          <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-gray-100">
            Dashboard Overview
          </h2>
          <p className="text-gray-700 dark:text-gray-300">
            This is your admin dashboard. Add your panels, stats, or controls here.
          </p>
        </div>
      </main>
    </div>
  );
}
