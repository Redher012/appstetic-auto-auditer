"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FiTrash2, FiEdit, FiEye, FiRefreshCw, FiSearch, FiCopy } from "react-icons/fi";
import Link from "next/link";
import Nav from "@/app/components/Nav";

export default function ManagePage() {
  const router = useRouter();
  const [audits, setAudits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [copiedId, setCopiedId] = useState(null);

  const fetchAudits = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch("/api/audits");
      if (!res.ok) throw new Error("Failed to fetch audits");
      const data = await res.json();
      setAudits(data.audits || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAudits();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm("Delete this audit?")) return;
    try {
      const res = await fetch(`/api/audits/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      setAudits((a) => a.filter((x) => x._id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCopyLink = async (auditId) => {
    try {
      const link = `${typeof window !== "undefined" ? window.location.origin : ""}/audit/${auditId}`;
      await navigator.clipboard.writeText(link);
      setCopiedId(auditId);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      alert("Failed to copy link");
    }
  };

  const filteredAudits = audits.filter((audit) => {
    const s = searchTerm.toLowerCase();
    return (
      audit._id?.toLowerCase().includes(s) ||
      audit.header?.website?.toLowerCase().includes(s) ||
      audit.header?.businessName?.toLowerCase().includes(s) ||
      audit.summary?.siteType?.toLowerCase().includes(s)
    );
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-neutral-800 to-neutral-700 flex items-center justify-center text-white">
        Loading audits...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-neutral-800 to-neutral-700 flex flex-col items-center justify-center text-white gap-4">
        <p>{error}</p>
        <button
          onClick={fetchAudits}
          className="px-4 py-2 bg-blue-600 rounded-lg hover:bg-blue-700 cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <>
      <Nav />
      <div className="min-h-screen bg-gradient-to-br from-neutral-800 to-neutral-700 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Audit Management</h1>
              <p className="text-neutral-300">Manage, edit, and delete website audits (saved locally as JSON)</p>
            </div>
            <button
              onClick={fetchAudits}
              className="px-4 py-2 bg-neutral-700 hover:bg-neutral-600 text-white rounded-lg flex items-center gap-2 cursor-pointer"
            >
              <FiRefreshCw className="w-5 h-5" />
              Refresh
            </button>
          </div>

          <div className="mb-6 relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by domain, business name, or site type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-neutral-800 text-white rounded-lg border border-neutral-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <p className="mb-6 text-neutral-300">
            Showing {filteredAudits.length} of {audits.length} audits
          </p>

          <div className="grid gap-4">
            {filteredAudits.length === 0 ? (
              <div className="bg-neutral-800 rounded-lg p-8 text-center text-neutral-300">
                {searchTerm ? "No audits match your search" : "No audits yet. Create one from the home page."}
              </div>
            ) : (
              filteredAudits.map((audit) => (
                <div
                  key={audit._id}
                  className="bg-neutral-800 rounded-lg p-6 border border-neutral-700 hover:border-neutral-600 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-semibold text-white">
                          {audit.header?.businessName || audit._id}
                        </h3>
                        <span className="px-2 py-1 bg-neutral-700 text-neutral-300 text-xs rounded">
                          {audit._id}
                        </span>
                      </div>
                      <p className="text-neutral-400 mb-1">{audit.header?.website || "—"}</p>
                      <p className="text-neutral-500 text-sm mb-2">{audit.summary?.siteType || "—"}</p>
                      <div className="flex items-center gap-4 text-sm text-neutral-400">
                        <span>
                          Updated: {audit.updatedAt ? new Date(audit.updatedAt).toLocaleDateString() : "—"}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      <button
                        onClick={() => handleCopyLink(audit._id)}
                        className={`p-2 rounded-lg transition-colors cursor-pointer ${
                          copiedId === audit._id ? "bg-green-600 hover:bg-green-700" : "bg-purple-600 hover:bg-purple-700"
                        } text-white`}
                        title={copiedId === audit._id ? "Copied!" : "Copy audit link"}
                      >
                        <FiCopy className="w-5 h-5" />
                      </button>
                      <Link
                        href={`/audit/${audit._id}`}
                        className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
                        title="View audit"
                      >
                        <FiEye className="w-5 h-5" />
                      </Link>
                      <Link
                        href={`/?edit=${audit._id}`}
                        className="p-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg"
                        title="Edit audit"
                      >
                        <FiEdit className="w-5 h-5" />
                      </Link>
                      <button
                        onClick={() => handleDelete(audit._id)}
                        className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-lg cursor-pointer"
                        title="Delete audit"
                      >
                        <FiTrash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
}
