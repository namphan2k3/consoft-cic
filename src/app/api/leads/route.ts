import { NextResponse } from "next/server";
import { submitLead } from "@/features/leads/service";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 },
    );
  }

  const result = await submitLead(body);
  if (!result.ok) {
    return NextResponse.json(result, { status: 400 });
  }

  return NextResponse.json(
    { ok: true, id: result.lead.id, leadType: result.lead.leadType },
    { status: 201 },
  );
}
