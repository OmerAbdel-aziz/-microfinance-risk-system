import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { getApplicationById, updateApplicationStatus } from "@/lib/services/microfinance";
import type { ApplicationStatus } from "@/lib/types/application";

const VALID_STATUSES: ApplicationStatus[] = [
  "initial",
  "pending_visit",
  "visit_completed",
  "approved",
];

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const existing = await getApplicationById(id);

  if (!existing) {
    return NextResponse.json(
      { error: "Application not found" },
      { status: 404 }
    );
  }

  if (existing.userId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const { status } = body as { status?: string };

  if (!status || !VALID_STATUSES.includes(status as ApplicationStatus)) {
    return NextResponse.json(
      {
        error: "Invalid status",
        validStatuses: VALID_STATUSES,
      },
      { status: 422 }
    );
  }

  const updated = await updateApplicationStatus(
    id,
    status as ApplicationStatus
  );

  return NextResponse.json(updated);
}
