"use client";

import { useState } from "react";
import { UploadCloud, FileText, CheckCircle2 } from "lucide-react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";

export default function UploadConstructionLeadPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleFile = (file: File) => {
    setSelectedFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);

    if (e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      alert("Please select a CSV file.");
      return;
    }

    try {
      setLoading(true);

      const uploadData = new FormData();
      uploadData.append("file", selectedFile);

      const response = await fetch(`${API_BASE_URL}/api/upload-construction`, {
        method: "POST",
        body: uploadData,
      });

      const data = await response.json();

      if (response.ok) {
        alert(data.message || "Upload successful!");
        setSelectedFile(null);

        const input = document.getElementById("fileUpload") as HTMLInputElement;
        if (input) {
          input.value = "";
        }
      } else {
        alert(data.message || "Upload failed.");
      }
    } catch (error) {
      console.error(error);
      alert("Something went wrong while uploading.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      {/* Header — matches Lead Entry / Lead Report styling */}
      <div className="flex items-center gap-3 mb-8 animate-fade-up">
        <div className="p-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 shadow-lg">
          <UploadCloud className="text-white" size={24} />
        </div>
        <div>
          <h2 className="text-4xl font-extrabold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
            Upload Construction Leads
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            Bulk-import leads from a CSV file.
          </p>
        </div>
      </div>

      <div className="bg-white shadow-lg rounded-lg p-8">
        {/* Drop zone */}
        <div className={`border-2 border-dashed rounded-xl p-2 text-center transition-all duration-200 ${dragActive ? "border-teal-600 bg-teal-50" : "border-gray-300 hover:border-teal-400 hover:bg-gray-50"}`} onDragOver={(e) => {e.preventDefault();setDragActive(true);}} onDragLeave={() => setDragActive(false)} onDrop={handleDrop}>
          <input type="file" id="fileUpload" accept=".csv" className="hidden" onChange={(e) => { if (e.target.files && e.target.files.length > 0) { handleFile(e.target.files[0]);}}}/>

          <label htmlFor="fileUpload" className="cursor-pointer block">
            <div className="mx-auto mb-4 w-14 h-14 rounded-full bg-gradient-to-r from-emerald-100 to-teal-100 flex items-center justify-center">
              <UploadCloud className="text-teal-700" size={26} />
            </div>

            <h3 className="text-lg font-semibold text-gray-800">
              Drag & Drop CSV File
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              or click here to browse
            </p>

            <p className="mt-4 text-xs text-gray-400">
              Supported format: CSV (.csv)
            </p>
          </label>
        </div>

        {/* Selected file summary */}
        {selectedFile && (
          <div className="mt-6 flex items-start gap-4 rounded-xl border border-emerald-100 bg-emerald-50 p-5">
            <div className="p-2 rounded-lg bg-white shadow-sm shrink-0">
              <FileText className="text-teal-700" size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-800 truncate">
                {selectedFile.name}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {(selectedFile.size / 1024).toFixed(2)} KB ·{" "}
                {selectedFile.type || "text/csv"}
              </p>
            </div>
            <CheckCircle2 className="text-emerald-600 shrink-0" size={20} />
          </div>
        )}

        <div className="mt-8 flex justify-end">
          <button onClick={handleUpload} disabled={loading} className="bg-gradient-to-r from-slate-800 to-slate-900 text-white px-7 h-11 rounded-xl shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-lg">
            {loading ? "Uploading..." : "Upload CSV File"}
          </button>
        </div>
      </div>
    </div>
  );
}
