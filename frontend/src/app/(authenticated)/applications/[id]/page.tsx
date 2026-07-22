import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { getApplicationById } from "@/lib/services/microfinance";
import { getStatusLabel } from "@/lib/services/status-labels";
import { readAppsFromCookie } from "@/lib/services/cookie-store";
import { ArrowLeft, CheckCircle2 } from "lucide-react";

interface Props {
  params: Promise<{ id: string }>;
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center py-2">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="font-medium text-sm">{value}</span>
    </div>
  );
}

export default async function ApplicationDetailPage({ params }: Props) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) redirect("/login");

  const { id } = await params;
  let application = await getApplicationById(id);

  if (!application) {
    const cookieJar = await cookies();
    const rawCookie = cookieJar.get("mutaman-apps")?.value ?? "";
    const cookieApps = readAppsFromCookie(`mutaman-apps=${rawCookie}`);
    application = cookieApps.find((a) => a.id === id) ?? null;
  }

  if (!application || application.userId !== session.user.id) {
    redirect("/applications");
  }

  return (
    <div className="container mx-auto px-4 py-12 md:py-16">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <Link href="/applications" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors mb-4">
            <ArrowLeft className="h-4 w-4" />Back to Applications
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold">Application Details</h1>
          <p className="text-muted-foreground mt-1">
            Reference Number: <span className="font-bold text-foreground direction-ltr inline-block">{application.referenceNumber}</span>
          </p>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Application Information</CardTitle>
              <span className={`text-sm font-semibold px-2 py-0.5 rounded-full ${
                application.status === "approved" ? "bg-emerald-500/10 text-emerald-600"
                : application.status === "visit_completed" ? "bg-blue-500/10 text-blue-600"
                : application.status === "pending_visit" ? "bg-amber-500/10 text-amber-600"
                : "bg-muted text-muted-foreground"
              }`}>{getStatusLabel(application.status)}</span>
            </div>
          </CardHeader>
          <CardContent>
            <DetailRow label="Activity Type" value={application.activityType} />
            <hr className="border-border" />
            <DetailRow label="Financing Purpose" value={application.fundingPurpose} />
            <hr className="border-border" />
            <DetailRow label="Financing Amount" value={`${parseFloat(application.amount || "0").toLocaleString("en-US")} SDG`} />
            <hr className="border-border" />
            <DetailRow label="Repayment Period" value={`${application.repaymentPeriodValue} ${application.repaymentPeriodUnit}`} />
            <hr className="border-border" />
            <DetailRow label="Address" value={application.address} />
            <hr className="border-border" />
            <DetailRow label="Submission Date" value={new Date(application.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })} />
            {application.notes && (
              <>
                <hr className="border-border" />
                <div className="py-2">
                  <span className="text-sm text-muted-foreground">Notes</span>
                  <p className="text-sm mt-1 leading-relaxed">{application.notes}</p>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Application Status History</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-0">
              {application.statusHistory.map((entry, index) => (
                <div key={index} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      index === application.statusHistory.length - 1 ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary"
                    }`}>
                      <CheckCircle2 className="h-4 w-4" />
                    </div>
                    {index < application.statusHistory.length - 1 && <div className="w-px flex-1 bg-border my-1" />}
                  </div>
                  <div className={`pb-6 ${index === application.statusHistory.length - 1 ? "pb-0" : ""}`}>
                    <p className="text-sm font-semibold">{entry.label}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {new Date(entry.timestamp).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
