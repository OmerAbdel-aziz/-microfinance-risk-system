import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getUserApplications } from "@/lib/services/microfinance";
import { readAppsFromCookie } from "@/lib/services/cookie-store";

export default async function ActiveApplicationPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }

  const userId = session.user.id;
  const seedApps = await getUserApplications(userId);
  const cookieJar = await cookies();
  const rawCookie = cookieJar.get("mutaman-apps")?.value ?? "";
  const cookieApps = readAppsFromCookie(`mutaman-apps=${rawCookie}`).filter(
    (a) => a.userId === userId
  );

  const seen = new Set(seedApps.map((a) => a.id));
  const allApps = [
    ...seedApps,
    ...cookieApps.filter((a) => !seen.has(a.id)),
  ];

  const active = allApps.find((a) => a.status !== "approved");

  if (active) {
    redirect(`/applications/${active.id}`);
  }

  redirect("/apply");
}
