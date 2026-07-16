import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { createApplication, getUserApplications } from "@/lib/services/microfinance";
import { readAppsFromCookie } from "@/lib/services/cookie-store";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.sub) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const seedApps = await getUserApplications(session.user.sub);
  const cookieHeader = request.headers.get("cookie") ?? "";
  const cookieApps = readAppsFromCookie(cookieHeader).filter(
    (a) => a.userId === session.user?.sub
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
  const session = await auth();
  if (!session?.user?.sub) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();

  const application = await createApplication(session.user.sub, {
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
      (a) => !(a.userId === session.user?.sub && a.id === application.id)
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
