import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { createApplication, getUserApplications } from "@/lib/services/microfinance";
import { readAppsFromCookie } from "@/lib/services/cookie-store";

export async function GET(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;
  const seedApps = await getUserApplications(userId);
  const cookieHeader = request.headers.get("cookie") ?? "";
  const cookieApps = readAppsFromCookie(cookieHeader).filter(
    (a) => a.userId === userId
  );

  const seen = new Set(seedApps.map((a) => a.id));
  const merged = [
    ...seedApps,
    ...cookieApps.filter((a) => !seen.has(a.id)),
  ].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return NextResponse.json(merged);
}

export async function POST(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;
  const body = await request.json();

  const application = await createApplication(userId, {
    address: body.address ?? "",
    activityType: body.activityType ?? "",
    fundingPurpose: body.fundingPurpose ?? "",
    amount: body.amount ?? "",
    repaymentPeriodValue: body.repaymentPeriodValue ?? "",
    repaymentPeriodUnit: body.repaymentPeriodUnit ?? "",
    notes: body.notes ?? "",
  });

  const cookieHeader = request.headers.get("cookie") ?? "";
  const existing = readAppsFromCookie(cookieHeader);
  const updated = [
    ...existing.filter(
      (a) => !(a.userId === userId && a.id === application.id)
    ),
    application,
  ];

  const response = NextResponse.json(application, { status: 201 });
  response.cookies.set("mutaman-apps", JSON.stringify(updated), {
    path: "/",
    maxAge: 86400,
    sameSite: "lax",
  });

  return response;
}
