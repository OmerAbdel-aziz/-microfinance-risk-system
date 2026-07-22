import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/Card";
import { getUserApplications } from "@/lib/services/microfinance";
import { getStatusLabel } from "@/lib/services/status-labels";
import { readAppsFromCookie } from "@/lib/services/cookie-store";
import { FileText, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default async function ApplicationsPage() {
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
  const applications = [
    ...seedApps,
    ...cookieApps.filter((a) => !seen.has(a.id)),
  ].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="container mx-auto px-4 py-12 md:py-16">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl md:text-3xl font-bold mb-2">My Applications</h1>
        <p className="text-muted-foreground leading-relaxed mb-8">
          View all your past and current financing applications.
        </p>

        {applications.length === 0 ? (
          <Card>
            <CardHeader>
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                <FileText className="h-6 w-6 text-muted-foreground" />
              </div>
              <CardTitle className="text-center">No Applications</CardTitle>
              <CardDescription className="text-center">
                You haven&apos;t submitted any financing applications yet.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Link href="/apply">
                <Button>Submit Your First Application Now</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {applications.map((app) => (
              <Link
                key={app.id}
                href={`/applications/${app.id}`}
                className="block"
              >
                <div className="flex items-center justify-between p-4 rounded-lg border bg-card hover:border-primary/30 hover:bg-accent/30 transition-colors">
                  <div className="min-w-0">
                    <p className="font-medium text-sm truncate">
                      {app.activityType || "New Application"} — {app.fundingPurpose}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-xs text-muted-foreground">
                        {app.referenceNumber}
                      </p>
                      <span className="text-muted-foreground">•</span>
                      <p className="text-xs text-muted-foreground">
                        {new Date(app.createdAt).toLocaleDateString("en-US")}
                      </p>
                      <span className="text-muted-foreground">•</span>
                      <p className="text-xs text-muted-foreground">
                        {parseFloat(app.amount || "0").toLocaleString("en-US")} SDG
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`text-xs font-medium px-2 py-1 rounded-full ${
                        app.status === "approved"
                          ? "bg-emerald-500/10 text-emerald-600"
                          : app.status === "visit_completed"
                            ? "bg-blue-500/10 text-blue-600"
                            : app.status === "pending_visit"
                              ? "bg-amber-500/10 text-amber-600"
                              : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {getStatusLabel(app.status)}
                    </span>
                    <ArrowLeft className="h-4 w-4 text-muted-foreground shrink-0" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
