import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { generateBffToken } from "@/lib/token";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:8080";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (session.user.role !== "OFFICER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const token = generateBffToken(session.user.id, session.user.role);
  const body = await request.json();

  const response = await fetch(`${BACKEND_URL}/api/v1/applications/${id}/decision`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });

  const data = await response.json();
  return NextResponse.json(data, { status: response.status });
}
