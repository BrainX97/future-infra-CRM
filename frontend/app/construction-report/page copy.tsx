"use client";

import { useState } from "react";
import { Building2 } from "lucide-react";
import { Check, X } from "lucide-react"
import { useRouter } from "next/navigation";

interface Lead {
  id: number;
  date: string;
  when_want_to_start: string;
  full_name: string;
  phone_number: string;
  city: string;
  property_type: string;
  property_area: string;
  possession: string;
  comment_1: string;
  comment_2: string;
}

export default function ConstructionLeadReport() {
  const router = useRouter();
  const today = new Date().toISOString().split("T")[0];
  const [fromDate, setFromDate] = useState(today);
  const [toDate, setToDate] = useState(today);

  const [loading, setLoading] = useState(false);

  const [leads, setLeads] = useState<Lead[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editData, setEditData] = useState<Lead | null>(null);

  const fetchReport = async () => {
    if (!fromDate || !toDate) {
      alert("Please select From Date and To Date");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `http://localhost:5000/api/construction/report?fromDate=${fromDate}&toDate=${toDate}`
      );

      const result = await response.json();

      console.log(result);

      if (result.success) {
        setLeads(result.data);
        setTotalRecords(result.totalRecords);
      } else {
        setLeads([]);
        setTotalRecords(0);
        alert(result.message);
      }
    } catch (error) {
      console.error(error);
      alert("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const resetReport = () => {
    setFromDate("");
    setToDate("");
    setLeads([]);
    setTotalRecords(0);
  };

  // const handleEdit = (lead: Lead) => {
  //   // setEditingId(lead.id);
  //   // setEditData({ ...lead });
  //   router.push('/construction-entry');
  // };
  const handleEdit = (id: string | number) => {
    router.push(`/construction-entry?id=${id}`);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!editData) return;

    setEditData({
      ...editData,
      [e.target.name]: e.target.value,
    });
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditData(null);
  };

  const handleSave = async () => {
    try {
      // API Call Here
      //console.log(editData);
      const response = await fetch(
        `http://localhost:5000/api/construction/${editingId}`, 
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(editData),
        }
      );
      const result = await response.json();
      if(result.success){
        alert("Record updated successfully");
      }
      setLeads((prev) =>
        prev.map((lead) =>
          lead.id === editData?.id ? (editData as Lead) : lead
        )
      );
      setEditingId(null);
      setEditData(null);
    } catch (err) {
      console.log(err);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this lead?")) return;

    try {
      // Delete API
      //console.log(id);
      const response = await fetch(
        `http://localhost:5000/api/construction/${id}`,
        {
          method: "DELETE",
        }
      );
      const result = await response.json();
      if(result.success){
        alert("Record deleted successfully");
        totalRecords > 0 && setTotalRecords(totalRecords - 1);
        //clear the record from the table
        setLeads((prev) => prev.filter((lead) => lead.id !== id));
      }else{
        alert(result.message);
      }
    } catch (err) {
      console.log(err);
    }
  };

  const renderCell = (
    leadId: number,
    field: keyof Lead,
    value: any,
    type = "text"
  ) => { 
    if (editingId !== leadId) {
      return field === "date"
      ? new Date(value).toLocaleDateString("en-GB")
      : value;
    }

    return (
      <input type={type} name={field} value={editData?.[field] || ""} onChange={handleChange}className="border rounded px-2 py-1 w-full" />
    );
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">

      {/* Header */}
      <div className="flex items-center gap-3 mb-8 animate-fade-up">
        <div className="p-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 shadow-lg">
          <Building2 className="text-white" size={24} />
        </div>
        <div>
          <h2 className="text-4xl font-extrabold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">Construction Lead Report</h2>
          <p className="text-gray-500 text-sm mt-1">Search construction leads by selecting a date range.</p>
        </div>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold mb-6">Date Range Filter</h2>
        <div className="grid lg:grid-cols-4 md:grid-cols-2 gap-6">
          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">From Date</label>
            <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="w-56 h-10 px-3 text-sm bg-white border border-gray-300 rounded-xl shadow-sm transition-all duration-200 focus:outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100 hover:border-green-500"/>
          </div>
          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">To Date</label>
            <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="w-56 h-10 px-3 text-sm bg-white border border-gray-300 rounded-xl shadow-sm transition-all duration-200 focus:outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100 hover:border-green-500" />
          </div>
          <div className="flex items-end">
            <button onClick={fetchReport} disabled={loading} className="w-full h-11 rounded-xl bg-gradient-to-r from-slate-800 to-slate-900 text-white px-7 h-11 rounded-xl shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
              {loading ? "Searching..." : "Search Report"}
            </button>
          </div>
          <div className="flex items-end">
            <button onClick={resetReport} className="w-full h-11 rounded-xl bg-gradient-to-r from-rose-700 to-red-900 text-white font-semibold shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-allduration-300"> Reset </button>
          </div>
        </div>
      </div>

      {/* Total Records */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Report Result</h2>
        <span className="bg-green-100 text-green-700 px-5 py-2 rounded-lg font-semibold">Total Records : {totalRecords}</span>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-md overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-gradient-to-r from-emerald-700 via-green-700 to-teal-700 text-white shadow-lg">
            <tr><th className="table-cell md:hidden px-5 py-4 text-left text-sm font-semibold uppercase tracking-wider border-r border-white/20">Id</th>
            <th className="px-5 py-4 text-left text-sm font-semibold uppercase tracking-wider border-r border-white/20">📅 Date</th>
            <th className="px-5 py-4 text-left text-sm font-semibold uppercase tracking-wider border-r border-white/20">🚀 Want To Start</th>
            <th className="px-5 py-4 text-left text-sm font-semibold uppercase tracking-wider border-r border-white/20">👤 Name</th>
            <th className="px-5 py-4 text-left text-sm font-semibold uppercase tracking-wider border-r border-white/20">📞 Phone Number</th>
            <th className="px-5 py-4 text-left text-sm font-semibold uppercase tracking-wider border-r border-white/20">📍 City</th>
            <th className="px-5 py-4 text-left text-sm font-semibold uppercase tracking-wider border-r border-white/20"> 🏠 Property Type</th>
            <th className="px-5 py-4 text-left text-sm font-semibold uppercase tracking-wider border-r border-white/20">📐 Property Area</th>
            <th className="px-5 py-4 text-left text-sm font-semibold uppercase tracking-wider border-r border-white/20">🔑 Possession</th>
            <th className="px-5 py-4 text-left text-sm font-semibold uppercase tracking-wider border-r border-white/20">💬 Comment 1</th>
            <th className="px-5 py-4 text-left text-sm font-semibold uppercase tracking-wider border-r border-white/20">💬 Comment 2</th>
            <th className="px-5 py-4 text-center text-sm font-semibold uppercase tracking-wider">⚙️ Action</th></tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="text-center py-12">Loading...</td>
              </tr>
              ) : leads.length > 0 ? (
                leads.map((lead) => (
                  <tr key={lead.id} className="border-b hover:bg-gray-50">
                    <td className="table-cell md:hidden px-5 py-4">{lead.id}</td>
                    <td>{renderCell(lead.id, "date", lead.date, "date")}</td>
                    <td>{renderCell(lead.id, "full_name", lead.full_name)}</td>
                    <td>{renderCell(lead.id, "phone_number", lead.phone_number)}</td>
                    <td>{renderCell(lead.id, "city", lead.city)}</td>
                    <td>{renderCell(lead.id, "property_type", lead.property_type)}</td>
                    <td>{renderCell(lead.id, "property_area", lead.property_area)}</td>
                    <td>{renderCell(lead.id, "possession", lead.possession)}</td>
                    <td>{renderCell(lead.id, "when_want_to_start", lead.when_want_to_start)}</td>
                    <td>{renderCell(lead.id, "comment_1", lead.comment_1)}</td>
                    <td>{renderCell(lead.id, "comment_2", lead.comment_2)}</td>
                    <td className="px-5 py-3">{editingId === lead.id ? (
                      <div className="flex gap-2">
                        <div className="flex gap-3">
                          <button onClick={handleSave} className=" flex items-center gap-2 px-2 py-1 rounded-xl bg-gradient-to-r from-emerald-500 to-green-700 text-sm font-semibold shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">Save</button>
                          {/* <Check size={10} /> */}
                          <button onClick={handleCancel} className=" flex items-center gap-2 px-2 py-1 rounded-xl bg-gradient-to-r from-slate-500 to-slate-700 text-sm font-semibold shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">Cancel</button>
                        </div>
                      </div>
                      ) : (
                      <div className="flex gap-2">
                        <button onClick={() => handleEdit(lead.id)} className="flex items-center gap-2 px-2 py-1 rounded-xl bg-gradient-to-r from-emerald-500 to-green-700 text-sm font-semibold shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">Edit</button>
                        <button onClick={() => handleDelete(lead.id)} className="flex items-center gap-2 px-2 py-1 rounded-xl bg-gradient-to-r from-slate-500 to-slate-700 text-sm font-semibold shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">Delete</button>
                      </div>)}
                    </td>
                  </tr>
                ))
              ) : (
              <tr>
                <td colSpan={8} className="text-center py-16 text-gray-500">No Records Found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="bg-white rounded-xl shadow-md mt-6 p-4 flex justify-between items-center">
        <p className="text-gray-500">Showing {leads.length} of {totalRecords} entries</p>
      </div>
    </div>
  );
}