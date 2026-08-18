"use client";

import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { useAuth, homeRouteForRole } from "@/lib/auth";

export default function UnauthorizedPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="p-3 rounded-xl bg-red-100">
        <ShieldAlert className="text-red-600" size={24} />
      </div>
      <h1 className="text-2xl font-extrabold text-gray-800">Access denied</h1>
      <p className="text-gray-500 max-w-sm">
        Your account doesn't have permission to view that page.
      </p>
      <Link
        href={user ? homeRouteForRole(user.role) : "/login"}
        className="mt-2 h-10 px-5 flex items-center rounded-xl bg-gradient-to-r from-slate-800 to-slate-900 text-white text-sm font-semibold shadow-lg hover:shadow-2xl transition-all duration-300"
      >
        Back to safety
      </Link>
    </div>
  );
}
