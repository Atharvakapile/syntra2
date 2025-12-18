"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "../../sidebar/page"; // Adjust path if your admin sidebar is elsewhere
import axios from "axios";

export default function PendingInstitutionsPage() {
  const router = useRouter();
  const [institutions, setInstitutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (!token) {
      router.push("/admin/login");
      return;
    }

    const fetchData = async () => {
      try {
        const res = await axios.get("http://127.0.0.1:8000/api/admin/institutions/pending");
        setInstitutions(res.data.pending || []);
      } catch (err) {
        setError("Failed to fetch pending institutions.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [router]);

  const approveInstitution = async (id: string) => {
    try {
      await axios.post(`http://127.0.0.1:8000/api/admin/institutions/${id}/approve`);
      setInstitutions(institutions.filter((inst: any) => inst._id !== id));
    } catch (err) {
      alert("Error approving institution.");
    }
  };

  const rejectInstitution = async (id: string) => {
    const reason = prompt("Enter rejection reason:");
    try {
      await axios.post(`http://127.0.0.1:8000/api/admin/institutions/${id}/reject`, {
        reason: reason || "No reason provided",
      });
      setInstitutions(institutions.filter((inst: any) => inst._id !== id));
    } catch (err) {
      alert("Error rejecting institution.");
    }
  };

  return (
    <div className="min-h-screen flex bg-gray-100 dark:bg-gray-900">
      <aside className="w-64 fixed h-full border-r border-gray-200 dark:border-gray-700">
        <Sidebar />
      </aside>

      <main className="ml-64 flex-1 p-6">
        <h1 className="text-3xl font-bold mb-4 text-gray-900 dark:text-gray-100">
          Pending Institutions
        </h1>

        {loading && <p className="text-gray-600 dark:text-gray-400">Loading...</p>}
        {error && <p className="text-red-600">{error}</p>}

        {!loading && institutions.length === 0 && (
          <p className="text-gray-600 dark:text-gray-400">No pending institutions.</p>
        )}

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
                <p className="text-gray-600 dark:text-gray-400">
                  {inst.city}, {inst.state}
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => router.push(`/admin/institutions/${inst._id}`)}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  View
                </button>

                <button
                  onClick={() => approveInstitution(inst._id)}
                  className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                >
                  Approve
                </button>

                <button
                  onClick={() => rejectInstitution(inst._id)}
                  className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
