"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  FiFileText,
  FiCheckCircle,
  FiAward,
  FiEye,
  FiTool,
  FiSearch,
  FiShoppingCart,
  FiMessageSquare,
  FiTrendingUp,
  FiCopy,
  FiRefreshCw,
  FiCode,
  FiSave,
} from "react-icons/fi";
import { IoMdClose } from "react-icons/io";
import { extractDomainId } from "@/lib/auditUtils";
import Nav from "@/app/components/Nav";
import AuditReport from "@/app/components/AuditReport";

function WebsiteAuditPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");

  const [url, setUrl] = useState("https://appstetic.com");
  const [auditData, setAuditData] = useState(null);
  const [loadingAudit, setLoadingAudit] = useState(false);
  const [loadingEdit, setLoadingEdit] = useState(false);
  const [language, setLanguage] = useState("bg");
  const [jsonString, setJsonString] = useState("");
  const [jsonError, setJsonError] = useState(null);
  const [showJsonEditor, setShowJsonEditor] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);
  const [aiInstructions, setAiInstructions] = useState("");
  const [aiEditing, setAiEditing] = useState(false);
  const [aiError, setAiError] = useState(null);

  useEffect(() => {
    if (!editId) return;
    const load = async () => {
      setLoadingEdit(true);
      try {
        const res = await fetch(`/api/audits/${editId}`);
        if (!res.ok) throw new Error("Failed to load audit");
        const data = await res.json();
        setAuditData(data);
        setUrl(data.header?.website || url);
      } catch (err) {
        alert(`Failed to load audit: ${err.message}`);
      } finally {
        setLoadingEdit(false);
      }
    };
    load();
  }, [editId]);

  useEffect(() => {
    if (auditData) {
      setJsonString(JSON.stringify(auditData, null, 2));
      setJsonError(null);
    }
  }, [auditData]);

  const handleJsonChange = (value) => {
    setJsonString(value);
    setJsonError(null);
    try {
      setAuditData(JSON.parse(value));
    } catch {
      setJsonError("Invalid JSON");
    }
  };

  const formatJson = () => {
    try {
      const parsed = JSON.parse(jsonString);
      setJsonString(JSON.stringify(parsed, null, 2));
      setAuditData(parsed);
      setJsonError(null);
    } catch {
      setJsonError("Invalid JSON");
    }
  };

  const saveLocally = async () => {
    if (!auditData?.header?.website) {
      alert("No audit data to save");
      return;
    }
    setSaving(true);
    setSaveStatus(null);
    try {
      const domainId = extractDomainId(auditData.header.website);
      const { _debug, ...payload } = auditData;
      const res = await fetch(`/api/audits/${domainId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, _id: domainId }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to save");
      }
      setSaveStatus("success");
      if (!editId) {
        setTimeout(() => router.push(`/audit/${domainId}`), 1500);
      }
    } catch (e) {
      setSaveStatus("error");
      alert(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAIEdit = async () => {
    if (!auditData || !aiInstructions.trim()) {
      alert("Enter instructions for the AI");
      return;
    }
    setAiEditing(true);
    setAiError(null);
    try {
      const res = await fetch("/api/audits/edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentAudit: auditData,
          userInstructions: aiInstructions,
          language,
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "AI edit failed");
      }
      const d = await res.json();
      if (d.success) setAuditData(d.auditData);
      setAiInstructions("");
    } catch (e) {
      setAiError(e.message);
    } finally {
      setAiEditing(false);
    }
  };

  const handleAudit = async (e) => {
    e.preventDefault();
    setLoadingAudit(true);
    const start = Date.now();
    console.log("[Audit client] Sending POST /api/audits/generate", { url, language });
    try {
      const res = await fetch("/api/audits/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, language }),
      });
      console.log("[Audit client] Response received in", Math.round((Date.now() - start) / 1000), "s – status:", res.status);
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        console.error("[Audit client] Error response:", d);
        throw new Error(d.error || d.message || `HTTP ${res.status}`);
      }
      const data = await res.json();
      if (data.success) {
        console.log("[Audit client] Success, got auditData");
        setAuditData(data.auditData);
      } else {
        throw new Error(data.error || "Generation failed");
      }
    } catch (err) {
      console.error("[Audit client] Failed:", err?.message || err, err);
      alert(err.message);
    } finally {
      setLoadingAudit(false);
    }
  };

  if (loadingEdit) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
        Loading audit...
      </div>
    );
  }

  if (!auditData && !editId) {
    return (
      <div className="min-h-screen bg-slate-950">
        <Nav />
        <div className="flex flex-col items-center justify-center min-h-[80vh] px-4">
          <form
            onSubmit={handleAudit}
            className="space-y-6 text-center max-w-sm w-full bg-neutral-800 py-16 px-8 rounded-3xl"
          >
            <p className="text-neutral-200 text-xl">Enter a website URL to audit</p>
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              required
              className="w-full px-4 py-2 rounded-lg text-white border border-neutral-500 bg-neutral-900 placeholder-neutral-500"
              placeholder="https://example.com"
            />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full px-4 py-2 rounded-lg text-white border border-neutral-500 bg-neutral-900"
            >
              <option value="bg">Bulgarian</option>
              <option value="en">English</option>
            </select>
            <button
              type="submit"
              disabled={loadingAudit}
              className="px-6 py-3 rounded-xl bg-neutral-200 text-neutral-900 font-semibold hover:bg-neutral-300 disabled:opacity-50 cursor-pointer"
            >
              {loadingAudit ? "Running audit..." : "Run audit"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (editId && !auditData) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white gap-4">
        <p>Failed to load audit</p>
        <button
          onClick={() => router.push("/")}
          className="px-4 py-2 bg-blue-600 rounded-lg hover:bg-blue-700 cursor-pointer"
        >
          Back to home
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-800 to-neutral-700">
      <Nav />
      {editId && (
        <div className="max-w-[1800px] mx-auto mb-4 mt-4 px-4 py-2 bg-amber-600 text-white rounded-lg flex items-center justify-between">
          <span className="font-semibold">Editing: {editId}</span>
          <button
            onClick={() => router.push("/manage")}
            className="px-3 py-1 bg-amber-700 hover:bg-amber-800 rounded text-sm cursor-pointer"
          >
            Back to Manage
          </button>
        </div>
      )}
      <div className="flex flex-col lg:flex-row gap-4 max-w-[1800px] mx-auto px-4 pb-12">
        <div className={`flex-1 ${showJsonEditor ? "lg:max-w-[900px]" : ""}`}>
          <AuditReport
            auditData={auditData}
            onSave={saveLocally}
            saving={saving}
            saveStatus={saveStatus}
          />
        </div>
        {showJsonEditor && (
          <div className="w-full lg:w-[500px] flex-shrink-0 bg-neutral-900 rounded-lg flex flex-col h-[600px] lg:h-[calc(100vh-8rem)] sticky top-4">
            <div className="flex items-center justify-between p-4 border-b border-neutral-700">
              <div className="flex items-center gap-2">
                <FiCode className="w-5 h-5 text-neutral-300" />
                <h3 className="text-white font-semibold">JSON Editor</h3>
              </div>
              <button
                onClick={() => setShowJsonEditor(false)}
                className="text-neutral-400 hover:text-white cursor-pointer"
                title="Hide editor"
              >
                <IoMdClose className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 border-b border-neutral-700 bg-neutral-800">
              <h4 className="text-white font-semibold text-sm mb-3">AI Edit</h4>
              <textarea
                value={aiInstructions}
                onChange={(e) => {
                  setAiInstructions(e.target.value);
                  setAiError(null);
                }}
                placeholder="Instructions for AI to modify the audit..."
                className="w-full p-3 bg-neutral-950 text-neutral-100 text-sm rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 mb-2"
                rows={3}
                disabled={aiEditing}
              />
              {aiError && (
                <p className="text-red-400 text-xs mb-2">{aiError}</p>
              )}
              <button
                onClick={handleAIEdit}
                disabled={aiEditing || !aiInstructions.trim()}
                className="w-full px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
              >
                {aiEditing ? "Applying..." : "Apply AI changes"}
              </button>
            </div>
            <div className="flex gap-2 p-3 border-b border-neutral-700 bg-neutral-800">
              <button
                onClick={formatJson}
                className="px-3 py-1.5 text-xs bg-neutral-700 hover:bg-neutral-600 text-neutral-200 rounded flex items-center gap-1.5 cursor-pointer"
              >
                <FiRefreshCw className="w-3 h-3" /> Format
              </button>
              <button
                onClick={() => navigator.clipboard.writeText(jsonString)}
                className="px-3 py-1.5 text-xs bg-neutral-700 hover:bg-neutral-600 text-neutral-200 rounded flex items-center gap-1.5 cursor-pointer"
              >
                <FiCopy className="w-3 h-3" /> Copy
              </button>
            </div>
            {jsonError && (
              <div className="px-4 py-2 bg-red-900/30 border-b border-red-800 text-red-300 text-xs">
                {jsonError}
              </div>
            )}
            <textarea
              value={jsonString}
              onChange={(e) => handleJsonChange(e.target.value)}
              className="flex-1 w-full p-4 bg-neutral-950 text-neutral-100 font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              spellCheck={false}
            />
          </div>
        )}
      </div>
      {!showJsonEditor && (
        <button
          onClick={() => setShowJsonEditor(true)}
          className="fixed bottom-8 right-8 w-14 h-14 bg-neutral-900 hover:bg-neutral-800 text-white rounded-full shadow-lg flex items-center justify-center cursor-pointer"
          title="Show JSON Editor"
        >
          <FiCode className="w-6 h-6" />
        </button>
      )}
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Loading...</div>}>
      <WebsiteAuditPage />
    </Suspense>
  );
}
