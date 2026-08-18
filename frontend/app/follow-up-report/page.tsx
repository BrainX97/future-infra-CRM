"use client";

import { useState } from "react";
import { Bell } from "lucide-react";
import { useRouter } from "next/navigation";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";

interface FollowUpRow {
  follow_up_id: number;
  follow_up_date: string;
  status: "pending" | "done";
  lead_id: number;
  full_name: string;
  phone_number: string;
  city: string;
  property_type: string;
  is_overdue: 0 | 1;
}

type StatusFilter = "all" | "pending" | "done";

function formatDateDisplay(value: string | null | undefined): string {
  if (!value) return "";
  const [year, month, day] = value.split("-");
  if (!year || !month || !day) return value;
  return `${day}/${month}/${year}`;
}

export default function FollowUpReportPage() {
  const router = useRouter();
  const today = new Date().toISOString().split("T")[0];

  const [fromDate, setFromDate] = useState(today);
  const [toDate, setToDate] = useState(today);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState<FollowUpRow[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");

  const fetchReport = async () => {
    if (!fromDate || !toDate) {
      alert("Please select From Date and To Date");
      return;
    }

    try {
      setLoading(true);
      setErrorMessage("");

      const params = new URLSearchParams({ fromDate, toDate });
      if (statusFilter !== "all") params.set("status", statusFilter);

      const response = await fetch(
        `${API_BASE_URL}/api/construction/follow-ups/report?${params.toString()}`
      );
      const result = await response.json();

      if (result.success) {
        setRows(result.data);
        setTotalRecords(result.totalRecords);
      } else {
        setRows([]);
        setTotalRecords(0);
        setErrorMessage(result.message || "Something went wrong.");
      }
    } catch (error) {
      console.error(error);
      setErrorMessage("Something went wrong while loading the report.");
    } finally {
      setLoading(false);
    }
  };

  const resetReport = () => {
    setFromDate(today);
    setToDate(today);
    setStatusFilter("all");
    setRows([]);
    setTotalRecords(0);
    setErrorMessage("");
  };

  const markDone = async (followUpId: number) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/construction/follow-ups/${followUpId}/done`,
        { method: "PUT" }
      );
      const result = await response.json();
      if (result.success) {
        setRows((prev) =>
          prev.map((r) =>
            r.follow_up_id === followUpId
              ? { ...r, status: "done", is_overdue: 0 }
              : r
          )
        );
      } else {
        alert(result.message || "Couldn't update this follow-up.");
      }
    } catch (err) {
      console.error(err);
      alert("Something went wrong while updating.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8 animate-fade-up">
        <div className="p-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 shadow-lg">
          <Bell className="text-white" size={24} />
        </div>
        <div>
          <h2 className="text-4xl font-extrabold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
            Follow-up Report
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            Search follow-up reminders by date range and status.
          </p>
        </div>
      </div>

      {errorMessage && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      {/* Filter */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold mb-6">Date Range Filter</h2>
        <div className="grid lg:grid-cols-5 md:grid-cols-2 gap-6">
          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">From Date</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full h-10 px-3 text-sm bg-white border border-gray-300 rounded-xl shadow-sm transition-all duration-200 focus:outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100 hover:border-green-500"
            />
          </div>
          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">To Date</label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full h-10 px-3 text-sm bg-white border border-gray-300 rounded-xl shadow-sm transition-all duration-200 focus:outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100 hover:border-green-500"
            />
          </div>
          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="w-full h-10 px-3 text-sm bg-white border border-gray-300 rounded-xl shadow-sm transition-all duration-200 focus:outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100 hover:border-green-500"
            >
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="done">Done</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={fetchReport}
              disabled={loading}
              className="w-full h-10 rounded-xl bg-gradient-to-r from-slate-800 to-slate-900 text-white shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 disabled:opacity-60"
            >
              {loading ? "Searching..." : "Search"}
            </button>
          </div>
          <div className="flex items-end">
            <button
              onClick={resetReport}
              className="w-full h-10 rounded-xl bg-gradient-to-r from-rose-700 to-red-900 text-white font-semibold shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Total Records */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Report Result</h2>
        <span className="bg-green-100 text-green-700 px-5 py-2 rounded-lg font-semibold">
          Total Records : {totalRecords}
        </span>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-md overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-gradient-to-r from-emerald-700 via-green-700 to-teal-700 text-white shadow-lg">
            <tr>
              <th className="px-5 py-4 text-left text-sm font-semibold uppercase tracking-wider border-r border-white/20">📅 Follow-up Date</th>
              <th className="px-5 py-4 text-left text-sm font-semibold uppercase tracking-wider border-r border-white/20">👤 Name</th>
              <th className="px-5 py-4 text-left text-sm font-semibold uppercase tracking-wider border-r border-white/20">📞 Phone Number</th>
              <th className="px-5 py-4 text-left text-sm font-semibold uppercase tracking-wider border-r border-white/20">📍 City</th>
              <th className="px-5 py-4 text-left text-sm font-semibold uppercase tracking-wider border-r border-white/20">🏠 Property Type</th>
              <th className="px-5 py-4 text-left text-sm font-semibold uppercase tracking-wider border-r border-white/20">Status</th>
              <th className="px-5 py-4 text-center text-sm font-semibold uppercase tracking-wider">⚙️ Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="text-center py-12">Loading...</td>
              </tr>
            ) : rows.length > 0 ? (
              rows.map((row) => (
                <tr key={row.follow_up_id} className="border-b hover:bg-gray-50">
                  <td className="px-5 py-3">
                    <span className={row.is_overdue ? "text-rose-600 font-semibold" : ""}>
                      {formatDateDisplay(row.follow_up_date)}
                      {row.is_overdue ? " (Overdue)" : ""}
                    </span>
                  </td>
                  <td className="px-5 py-3">{row.full_name}</td>
                  <td className="px-5 py-3">{row.phone_number}</td>
                  <td className="px-5 py-3">{row.city}</td>
                  <td className="px-5 py-3">{row.property_type}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`px-2 py-1 rounded-lg text-xs font-semibold ${
                        row.status === "done"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {row.status === "done" ? "Done" : "Pending"}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex gap-2 justify-center">
                      <button
                        onClick={() => router.push(`/construction-entry?id=${row.lead_id}`)}
                        className="flex items-center gap-2 px-2 py-1 rounded-xl bg-gradient-to-r from-emerald-500 to-green-700 text-white text-sm font-semibold shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
                      >
                        Edit Lead
                      </button>
                      {row.status === "pending" && (
                        <button
                          onClick={() => markDone(row.follow_up_id)}
                          className="flex items-center gap-2 px-2 py-1 rounded-xl bg-gradient-to-r from-slate-500 to-slate-700 text-white text-sm font-semibold shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
                        >
                          Mark Done
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="text-center py-16 text-gray-500">No Records Found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="bg-white rounded-xl shadow-md mt-6 p-4 flex justify-between items-center">
        <p className="text-gray-500">Showing {rows.length} of {totalRecords} entries</p>
      </div>
    </div>
  );
}
