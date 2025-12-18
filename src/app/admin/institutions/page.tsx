"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "../sidebar/page"; // FIX THIS PATH
import axios from "axios";

export default function ApprovedInstitutionsPage() {
  const router = useRouter();
  const [institutions, setInstitutions] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (!token) {
      router.push("/admin/login");
      return;
    }

    const loadApproved = async () => {
      try {
        const res = await axios.get(
          "http://127.0.0.1:8000/api/admin/institutions/approved"
        );
        setInstitutions(res.data.approved || []);
      } catch (error) {
        console.error("Failed to load approved institutions");
      }
    };

    loadApproved();
  }, [router]);

  return (
    <div className="min-h-screen flex bg-gray-100 dark:bg-gray-900">
      {/* Sidebar */}
      <aside className="w-64 fixed h-full border-r border-gray-200 dark:border-gray-700">
        <Sidebar />
      </aside>

      {/* Main Content */}
      <main className="ml-64 flex-1 p-6">
        <h1 className="text-3xl font-bold mb-4 text-gray-900 dark:text-gray-100">
          Approved Institutions
        </h1>

        <div className="space-y-4">
          {institutions.map((inst: any) => (
            <div
              key={inst._id}
              className="bg-white dark:bg-gray-800 p-6 rounded shadow flex justify-between items-center"
            >
              <div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                  {inst.name}
                </h2>
                <p className="text-gray-700 dark:text-gray-300">{inst.email}</p>
              </div>

              <button
                onClick={() => router.push(`/admin/institutions/${inst._id}`)}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                View
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
