"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Loader2, CheckCircle2, ArrowLeft, Wrench } from "lucide-react";
import type { Application, ApplicationStatus } from "@/lib/types/application";
import Link from "next/link";

const STATUS_FLOW: { status: ApplicationStatus; label: string }[] = [
  { status: "initial", label: "Initial" },
  { status: "pending_visit", label: "Pending Visit" },
  { status: "visit_completed", label: "Visit Completed" },
  { status: "approved", label: "Approved" },
];

export default function DemoStatusPanel() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const hasFetched = useRef(false);

  const fetchApplications = useCallback(async () => {
    try {
      const response = await fetch("/api/applications");
      if (!response.ok) throw new Error("Failed to fetch");
      const data = await response.json();
      setApplications(data);
    } catch {
      setError("Failed to load applications");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!hasFetched.current) {
      hasFetched.current = true;
      fetchApplications();
    }
  }, [fetchApplications]);

  const handleStatusChange = async (appId: string, newStatus: ApplicationStatus) => {
    setUpdatingId(appId);
    try {
      const response = await fetch(`/api/applications/${appId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        const err = await response.json();
        setError(err.error || "An error occurred");
        return;
      }

      await fetchApplications();
      setError("");
    } catch {
      setError("Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Home
          </Link>
        </div>

        <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-2 mb-1">
            <Wrench className="h-5 w-5 text-amber-600" />
            <h2 className="font-semibold text-amber-700">Demo Control Panel</h2>
          </div>
          <p className="text-sm text-amber-700/80 leading-relaxed">
            This is a demo panel for simulating application status changes. In the real system,
            application status is managed by the financing team through the microfinance
            management system.
          </p>
        </div>

        {loading && (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}

        {error && (
          <div className="rounded-md bg-destructive/10 border border-destructive/30 p-3 mb-4">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        {!loading && applications.length === 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-center">No Applications</CardTitle>
              <CardDescription className="text-center">
                No applications have been submitted yet.
              </CardDescription>
            </CardHeader>
          </Card>
        )}

        {!loading &&
          applications.map((app) => (
            <Card key={app.id} className="mb-4">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">
                      {app.referenceNumber}
                    </CardTitle>
                    <CardDescription>
                      {app.activityType} · {parseFloat(app.amount || "0").toLocaleString("en-US")} SDG ·{" "}
                      {app.fundingPurpose}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <h4 className="text-sm font-medium mb-3">Status History:</h4>
                  <div className="space-y-0">
                    {app.statusHistory.map((entry, i) => (
                      <div key={i} className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <div
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                              i === app.statusHistory.length - 1
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted text-muted-foreground"
                            }`}
                          >
                            <CheckCircle2 className="h-3 w-3" />
                          </div>
                          {i < app.statusHistory.length - 1 && (
                            <div className="w-px flex-1 bg-border my-0.5" />
                          )}
                        </div>
                        <div className="pb-4">
                          <p className="text-xs font-semibold">{entry.label}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(entry.timestamp).toLocaleString("en-US")}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-medium mb-2">Change Status:</h4>
                  <div className="flex flex-wrap gap-2">
                    {STATUS_FLOW.map(({ status, label }) => (
                      <Button
                        key={status}
                        size="sm"
                        variant={app.status === status ? "default" : "outline"}
                        onClick={() => handleStatusChange(app.id, status)}
                        disabled={
                          updatingId === app.id || app.status === status
                        }
                        className="min-w-[100px]"
                      >
                        {updatingId === app.id ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : app.status === status ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : null}
                        {label}
                      </Button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
      </div>
    </div>
  );
}
