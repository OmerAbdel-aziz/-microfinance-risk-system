import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { generateBffToken } from "@/lib/token";
import { decisionBodySchema } from "../../../../validations";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:8080";

async function safeJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return { error: "Upstream service returned invalid response" };
  }
}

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

  const body = await request.json();
  const parsed = decisionBodySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request body", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { id } = await params;
  const token = generateBffToken(session.user.id, session.user.role);

  const response = await fetch(`${BACKEND_URL}/api/v1/applications/${id}/decision`, {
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
