"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Bell, Phone, MapPin, Clock } from "lucide-react";
import { useRouter } from "next/navigation";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";

interface FollowUp {
  follow_up_id: number;
  follow_up_date: string;
  lead_id: number;
  full_name: string;
  phone_number: string;
  city: string;
  is_overdue: 0 | 1;
}

export default function FollowUpBell() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<FollowUp[]>([]);
  const [dueCount, setDueCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const fetchFollowUps = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/api/construction/follow-ups/pending`);
      const json = await res.json();
      if (json.success) {
        setItems(json.data);
        setDueCount(json.dueCount);
      }
    } catch (err) {
      console.error("Failed to load follow-ups:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFollowUps();
    const interval = setInterval(fetchFollowUps, 60000); // poll every 60s
    return () => clearInterval(interval);
  }, [fetchFollowUps]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const markDone = async (followUpId: number) => {
    // Optimistic update so the item disappears immediately
    setItems((prev) => prev.filter((i) => i.follow_up_id !== followUpId));
    try {
      const res = await fetch(`${API_BASE_URL}/api/construction/follow-ups/${followUpId}/done`, {
        method: "PUT",
      });
      const json = await res.json();
      if (json.success) {
        setDueCount((prev) => Math.max(0, prev - 1));
      } else {
        fetchFollowUps(); // revert on failure
      }
    } catch (err) {
      console.error("Failed to mark follow-up done:", err);
      fetchFollowUps();
    }
  };

  const formatDateLabel = (dateStr: string, isOverdue: boolean) => {
    const [y, m, d] = dateStr.split("-");
    const label = `${d}/${m}/${y}`;
    if (isOverdue) return `Overdue · ${label}`;
    const todayStr = new Date().toISOString().split("T")[0];
    return dateStr === todayStr ? "Today" : label;
  };

  return (
    <div className="relative" ref={wrapperRef}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Follow-up reminders"
        className="relative p-2.5 rounded-xl bg-white/10 hover:bg-white/20 transition-colors duration-200"
      >
        <Bell className="text-white" size={20} />
        {dueCount > 0 && (
          <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[11px] font-bold leading-none">
            {dueCount > 9 ? "9+" : dueCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden z-50">
          <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-emerald-600 to-teal-600">
            <h3 className="text-white font-semibold text-sm">Follow-up Reminders</h3>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {loading && items.length === 0 ? (
              <p className="text-center text-sm text-gray-400 py-8">Loading...</p>
            ) : items.length === 0 ? (
              <p className="text-center text-sm text-gray-400 py-8">
                No follow-ups due. You're all caught up.
              </p>
            ) : (
              items.map((item) => (
                <div
                  key={item.follow_up_id}
                  className="px-4 py-3 border-b border-gray-50 hover:bg-gray-50 last:border-b-0"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      onClick={() => {
                        setOpen(false);
                        router.push(`/construction-entry?id=${item.lead_id}`);
                      }}
                      className="text-left flex-1"
                    >
                      <p className="font-semibold text-sm text-gray-800">{item.full_name}</p>
                      <p className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                        <Phone size={12} /> {item.phone_number}
                      </p>
                      {item.city && (
                        <p className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
                          <MapPin size={12} /> {item.city}
                        </p>
                      )}
                      <p
                        className={`flex items-center gap-1 text-xs mt-1 font-medium ${
                          item.is_overdue ? "text-rose-600" : "text-emerald-600"
                        }`}
                      >
                        <Clock size={12} />
                        {formatDateLabel(item.follow_up_date, !!item.is_overdue)}
                      </p>
                    </button>
                    <button
                      onClick={() => markDone(item.follow_up_id)}
                      className="shrink-0 text-xs font-semibold px-2 py-1 rounded-lg bg-emerald-100 text-emerald-700 hover:bg-emerald-200 transition-colors"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
