"use client";
import Link from "next/link";

export default function Nav() {
  return (
    <nav className="flex items-center gap-6 py-4 px-6 bg-neutral-900 text-neutral-200">
      <Link href="/" className="font-semibold hover:text-white transition-colors">
        Auto Auditer
      </Link>
      <Link href="/manage" className="hover:text-white transition-colors">
        Manage Audits
      </Link>
    </nav>
  );
}
