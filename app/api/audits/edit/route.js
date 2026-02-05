import { editAIAudit } from "../../../../lib/aiAuditGenerator";
import { NextResponse } from "next/server";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const {
      currentAudit,
      userInstructions,
      language = "bg",
    } = await req.json();

    if (!currentAudit) {
      return NextResponse.json(
        { error: "Current audit data is required" },
        { status: 400 }
      );
    }

    if (!userInstructions || userInstructions.trim().length === 0) {
      return NextResponse.json(
        { error: "User instructions are required" },
        { status: 400 }
      );
    }

    const editedAudit = await editAIAudit(
      currentAudit,
      userInstructions,
      language
    );

    return NextResponse.json({
      success: true,
      auditData: editedAudit,
    });
  } catch (error) {
    console.error("AI edit failed:", error);
    return NextResponse.json(
      {
        error: "AI edit failed",
        message: error.message,
        details: process.env.NODE_ENV === "development" ? error.stack : undefined,
      },
      { status: 500 }
    );
  }
}
