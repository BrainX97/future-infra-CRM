"use client";

import Link from "next/link";
import { HardHat, LogOut, Building2 } from "lucide-react";
import { useAuth, useRequireRole } from "@/lib/auth";

export default function StaffHomePage() {
  const { user, isLoading } = useRequireRole(["admin", "staff"]);
  const { logout } = useAuth();

  if (isLoading || !user) return null;

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 shadow-lg">
            <HardHat className="text-white" size={24} />
          </div>
          <div>
            <h2 className="text-3xl font-extrabold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              Welcome, {user.full_name}
            </h2>
            <p className="text-gray-500 text-sm mt-1">Signed in as {user.role}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2 h-10 px-4 rounded-xl border border-gray-300 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
        >
          <LogOut size={16} /> Sign out
        </button>
      </div>

      <Link
        href="/construction-entry"
        className="flex items-center gap-4 bg-white shadow-lg rounded-xl p-6 hover:shadow-2xl hover:-translate-y-0.5 transition-all duration-300"
      >
        <div className="p-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 shadow-lg">
          <Building2 className="text-white" size={20} />
        </div>
        <div>
          <p className="font-semibold text-gray-800">Construction Lead Entry</p>
          <p className="text-sm text-gray-500">Add or update a project lead</p>
        </div>
      </Link>
    </div>
  );
}
