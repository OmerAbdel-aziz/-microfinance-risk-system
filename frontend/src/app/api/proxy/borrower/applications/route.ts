import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { generateBffToken } from "@/lib/token";
import { createApplicationBodySchema } from "../../validations";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:8080";

async function safeJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return { error: "Upstream service returned invalid response" };
  }
}

export async function GET(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (session.user.role !== "BORROWER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const token = generateBffToken(session.user.id, session.user.role);
  const url = new URL(`${BACKEND_URL}/api/v1/applications`);
  url.searchParams.set("userId", session.user.id);

  const response = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await safeJson(response);
  return NextResponse.json(data, { status: response.status });
}

export async function POST(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (session.user.role !== "BORROWER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = createApplicationBodySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request body", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const token = generateBffToken(session.user.id, session.user.role);

  const response = await fetch(`${BACKEND_URL}/api/v1/applications`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(parsed.data),
  });

  const data = await safeJson(response);
  return NextResponse.json(data, { status: response.status });
}
