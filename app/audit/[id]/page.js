"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Nav from "@/app/components/Nav";
import AuditReport from "@/app/components/AuditReport";

export default function PublicAuditPage() {
  const params = useParams();
  const id = params?.id;
  const [audit, setAudit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/audits/${id}`);
        if (!res.ok) throw new Error("Audit not found");
        const data = await res.json();
        setAudit(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
        Loading audit...
      </div>
    );
  }

  if (error || !audit) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white gap-4">
        <p>{error || "Audit not found"}</p>
        <Link
          href="/"
          className="px-4 py-2 bg-blue-600 rounded-lg hover:bg-blue-700"
        >
          Back to home
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-800 to-neutral-700">
      <Nav />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <AuditReport auditData={audit} />
      </div>
    </div>
  );
}
