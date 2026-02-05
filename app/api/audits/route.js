import { listAudits } from "../../../lib/auditStorage";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const audits = listAudits();
    return NextResponse.json({ success: true, audits });
  } catch (error) {
    console.error("Error listing audits:", error);
    return NextResponse.json(
      { error: "Failed to list audits", details: error.message },
      { status: 500 }
    );
  }
}
