import { getAudit, saveAudit, deleteAudit } from "../../../../lib/auditStorage";
import { NextResponse } from "next/server";

export async function GET(request, context) {
  try {
    const { id } = await context.params;
    const audit = getAudit(id);
    if (!audit) {
      return NextResponse.json({ error: "Audit not found" }, { status: 404 });
    }
    return NextResponse.json(audit);
  } catch (error) {
    console.error("Error fetching audit:", error);
    return NextResponse.json(
      { error: "Failed to fetch audit", details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request, context) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const { _id, ...auditData } = body;
    const auditId = id || _id;
    if (!auditId) {
      return NextResponse.json(
        { error: "Audit ID (_id) is required" },
        { status: 400 }
      );
    }
    const audit = saveAudit(auditId, { ...auditData, _id: auditId });
    return NextResponse.json(audit, { status: 201 });
  } catch (error) {
    console.error("Error saving audit:", error);
    return NextResponse.json(
      { error: "Failed to save audit", details: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request, context) {
  try {
    const { id } = await context.params;
    const deleted = deleteAudit(id);
    if (!deleted) {
      return NextResponse.json({ error: "Audit not found" }, { status: 404 });
    }
    return NextResponse.json(
      { success: true, message: "Audit deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting audit:", error);
    return NextResponse.json(
      { error: "Failed to delete audit", details: error.message },
      { status: 500 }
    );
  }
}
