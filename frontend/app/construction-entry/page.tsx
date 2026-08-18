"use client";

import { Suspense, useEffect, useState } from "react";
import { Building2 } from "lucide-react";
import { useSearchParams, useRouter } from "next/navigation";

// Centralize the API base so it's not hardcoded in multiple places.
// Set NEXT_PUBLIC_API_BASE_URL in your .env for production deploys.
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";
const EMPTY_FORM = {date: "", when_want_to_start: "", full_name: "", phone_number: "", city: "",
property_type: "", property_area: "", possession: "", comment_1: "", comment_2: "", follow_up_date: "",};

function ConstructionEntryForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const today = new Date().toISOString().split("T")[0];
  const [formData, setFormData] = useState({...EMPTY_FORM, date: today, follow_up_date: today,});
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!id) {
      // No id in the URL (e.g. navigated back to a fresh "new lead" state):
      // make sure the form is actually cleared.
      setFormData({ ...EMPTY_FORM, date: today, follow_up_date: today });
      return;
    }

    let cancelled = false;

    const fetchData = async () => {
      setIsLoading(true);
      setErrorMessage("");
      try {
        const res = await fetch(`${API_BASE_URL}/api/construction/${id}`);
        if (!res.ok) {
          throw new Error(`Failed to load lead (status ${res.status})`);
        }
        const json = await res.json();
        const record = json.data; // unwrap here
        if (cancelled) return;
        setFormData({
          date: record.date ? record.date.split("T")[0] : today,
          when_want_to_start: record.when_want_to_start ?? "",
          full_name: record.full_name ?? "",
          phone_number: record.phone_number ?? "",
          city: record.city ?? "",
          property_type: record.property_type ?? "",
          property_area: record.property_area ?? "",
          possession: record.possession ?? "",
          comment_1: record.comment_1 ?? "",
          comment_2: record.comment_2 ?? "",
          follow_up_date: today,
        });
      } catch (err) {
        if (!cancelled) {
          console.error(err);
          setErrorMessage(
            "Couldn't load this lead. Please refresh or try again."
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return; // guard against double submit

    const url = id
      ? `${API_BASE_URL}/api/construction/update/${id}`
      : `${API_BASE_URL}/api/construction/save`;
    const method = id ? "PUT" : "POST";

    setIsSubmitting(true);
    setErrorMessage("");
    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error(`Save failed (status ${response.status})`);
      }

      setFormData({ ...EMPTY_FORM, date: today, follow_up_date: today });

      // Clear the id from the URL after a successful update so the next
      // submit creates a NEW lead instead of silently overwriting this one.
      if (id) {
        router.replace("/construction-entry");
      }
      alert(id ? "Lead updated successfully!" : "Lead saved successfully!");
    } catch (err) {
      console.error(err);
      setErrorMessage("Something went wrong while saving. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSearch = () => {
    router.push("/construction-report");
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="flex items-center gap-3 mb-8 animate-fade-up">
        <div className="p-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 shadow-lg">
          <Building2 className="text-white" size={24} />
        </div>
        <div>
          <h2 className="text-4xl font-extrabold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
            Construction Lead Entry
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            Manage all your project leads in one place
          </p>
        </div>
      </div>

      {errorMessage && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white shadow-lg rounded-lg p-0">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">Date</label>
            <input type="date" name="date" value={formData.date} onChange={handleChange} disabled={isLoading} className="w-56 h-10 px-3 text-sm bg-white border border-gray-300 rounded-xl shadow-sm transition-all duration-200 focus:outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100 hover:border-green-500 disabled:opacity-60"/>
          </div>
          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">When Want to Start?</label>
            <input type="text" name="when_want_to_start" value={formData.when_want_to_start} onChange={handleChange} disabled={isLoading} placeholder="Enter When Want to Start" className="w-56 h-10 px-3 text-sm bg-white border border-gray-300 rounded-xl shadow-sm transition-all duration-200 focus:outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100 hover:border-green-500 disabled:opacity-60"/>
          </div>
          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">Name</label>
            <input type="text" name="full_name" value={formData.full_name} onChange={handleChange} disabled={isLoading} placeholder="Enter Full Name" className="w-56 h-10 px-3 text-sm bg-white border border-gray-300 rounded-xl shadow-sm transition-all duration-200 focus:outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100 hover:border-green-500 disabled:opacity-60"/>
          </div>
          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">Phone Number</label>
            <input type="text" name="phone_number" value={formData.phone_number} onChange={handleChange} disabled={isLoading} placeholder="Enter Phone Number" className="w-56 h-10 px-3 text-sm bg-white border border-gray-300 rounded-xl shadow-sm transition-all duration-200 focus:outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100 hover:border-green-500 disabled:opacity-60"/>
          </div>
          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">City</label>
            <input type="text" name="city" value={formData.city} onChange={handleChange} disabled={isLoading} placeholder="Enter City" className="w-56 h-10 px-3 text-sm bg-white border border-gray-300 rounded-xl shadow-sm transition-all duration-200 focus:outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100 hover:border-green-500 disabled:opacity-60"/>
          </div>
          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">Property Type</label>
            <input type="text" name="property_type" value={formData.property_type} onChange={handleChange} disabled={isLoading} placeholder="Enter Property Type" className="w-56 h-10 px-3 text-sm bg-white border border-gray-300 rounded-xl shadow-sm transition-all duration-200 focus:outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100 hover:border-green-500 disabled:opacity-60"/>
          </div>
          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">Property Area</label>
            <input type="text" name="property_area" value={formData.property_area} onChange={handleChange} disabled={isLoading} placeholder="Enter Property Area" className="w-56 h-10 px-3 text-sm bg-white border border-gray-300 rounded-xl shadow-sm transition-all duration-200 focus:outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100 hover:border-green-500 disabled:opacity-60"/>
          </div>
          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">Possession</label>
            <input type="text" name="possession" value={formData.possession} onChange={handleChange}disabled={isLoading} placeholder="Enter Possession" className="w-56 h-10 px-3 text-sm bg-white border border-gray-300 rounded-xl shadow-sm transition-all duration-200 focus:outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100 hover:border-green-500 disabled:opacity-60"/>
          </div>
          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">Comment 1</label>
            <input type="text" name="comment_1" value={formData.comment_1} onChange={handleChange}disabled={isLoading} placeholder="Enter Comment 1" className="w-56 h-10 px-3 text-sm bg-white border border-gray-300 rounded-xl shadow-sm transition-all duration-200 focus:outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100 hover:border-green-500 disabled:opacity-60"/>
          </div>
          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">Comment 2</label>
            <input type="text" name="comment_2" value={formData.comment_2} onChange={handleChange}disabled={isLoading} placeholder="Enter Comment 2" className="w-56 h-10 px-3 text-sm bg-white border border-gray-300 rounded-xl shadow-sm transition-all duration-200 focus:outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100 hover:border-green-500 disabled:opacity-60"/>
          </div>
          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">Follow Up Date</label>
            <input type="date" name="follow_up_date" value={formData.follow_up_date} onChange={handleChange} disabled={isLoading} className="w-56 h-10 px-3 text-sm bg-white border border-gray-300 rounded-xl shadow-sm transition-all duration-200 focus:outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100 hover:border-green-500 disabled:opacity-60"/>
          </div>
        </div>
        <div className="mt-8 flex justify-end gap-4">
          <button type="submit" disabled={isSubmitting || isLoading} className="bg-gradient-to-r from-slate-800 to-slate-900 text-white px-7 h-11 rounded-xl shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-lg">{isSubmitting ? "Saving..." : "Save"}</button>
          <button type="button" onClick={handleSearch} className="bg-gradient-to-r from-cyan-600 to-sky-700 text-white px-7 h-11 rounded-xl shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">Search</button>
        </div>
      </form>
    </div>
  );
}

// useSearchParams() requires a Suspense boundary in the App Router,
// otherwise Next.js will throw a build/runtime error.
export default function ConstructionEntryPage() {
  return (
    <Suspense fallback={null}>
      <ConstructionEntryForm />
    </Suspense>
  );
}
