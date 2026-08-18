"use client";
import { useState } from "react";
import FollowUpBell from "../components/FollowUpBell"; // adjust the path to wherever FollowUpBell.tsx lives
import { useAuth } from "@/lib/auth";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50" style={{background: "linear-gradient(90deg, #5BEFF4 0%, #06CDD4 55%, #036A70 100%)",}}>
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <h1 className="text-2xl font-bold tracking-wide" style={{color: "#FFFFFF", textShadow: "0px 2px 6px rgba(0, 0, 0, 0.25)"}}>
          Future Infrastructure
        </h1>

        {/* Desktop Menu */}
        <ul className="hidden md:flex items-center gap-8 text-gray-700 font-medium">
          <li className="relative group">
            <button className="flex items-center gap-2 text-white font-semibold text-[16px] hover:text-cyan-100 transition-all duration-300">Construction<span className="text-xs">▼</span></button>

            {/* Dropdown */}
            <ul className="absolute left-0 mt-2 w-56 bg-white shadow-lg rounded-lg border opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50">
              <li><a href="/construction-entry" className="flex items-center gap-3 px-5 py-3 rounded-lg text-slate-700 font-medium transition-all duration-300 hover:bg-gradient-to-r hover:from-cyan-50 hover:to-teal-100 hover:text-teal-800 hover:shadow-md">🏗️<span>Lead Entry</span></a></li>

              <li><a href="/upload-construction-lead" className="flex items-center gap-3 px-5 py-3 text-slate-700 font-medium rounded-lg transition-all duration-300 hover:bg-gradient-to-r hover:from-cyan-50 hover:to-teal-100 hover:text-teal-700 hover:pl-7">📤 <span>Upload Lead</span></a></li>

              <li>
                <a href="/construction-report" className="flex items-center gap-3 px-5 py-3 text-slate-700 font-medium rounded-lg transition-all duration-300 hover:bg-gradient-to-r hover:from-cyan-50 hover:to-teal-100 hover:text-teal-700 hover:pl-7">📊<span>Lead Report</span></a>
              </li>
              <li>
                <a href="/follow-up-report" className="flex items-center gap-3 px-5 py-3 text-slate-700 font-medium rounded-lg transition-all duration-300 hover:bg-gradient-to-r hover:from-cyan-50 hover:to-teal-100 hover:text-teal-700 hover:pl-7">📊<span>Follow Up Report</span></a>
              </li>
            </ul>
          </li>

          {/* Only admins see this link */}
          {/* {isAdmin && ( */}
            <li>
              <a
                href="/admin/users"
                className="flex items-center gap-2 text-white font-semibold text-[16px] hover:text-cyan-100 transition-all duration-300"
              >
                👤 <span>User Management</span>
              </a>
            </li>
          {/* )} */}
        </ul>

        {/* Right side: bell + mobile toggle */}
        <div className="flex items-center gap-3">
          <FollowUpBell />

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-2xl text-white"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            ☰
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t">
          <ul className="flex flex-col p-4 space-y-4">
            <li><a href="/construction-entry">🏗️ Lead Entry</a></li>
            <li><a href="/upload-construction-lead">📤 Upload Lead</a></li>
            <li><a href="/construction-report">📊 Lead Report</a></li>
            {isAdmin && (
              <li><a href="/admin/users">👤 User Management</a></li>
            )}
          </ul>
        </div>
      )}
    </nav>
  );
}

export default Navbar;