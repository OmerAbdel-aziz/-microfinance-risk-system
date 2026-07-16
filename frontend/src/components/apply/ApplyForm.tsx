"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/Card";
import { CheckCircle, FileCheck, Loader2 } from "lucide-react";
import { getStatusLabel } from "@/lib/services/status-labels";
import type { Application } from "@/lib/types/application";

interface ApplyFormProps {
  userName: string;
  userNationalId: string;
  userPhone: string;
}

const FUNDING_PURPOSES = ["Equipment Purchase", "Working Capital", "Business Expansion"];

export default function ApplyForm({
  userName,
  userNationalId,
  userPhone,
}: ApplyFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [createdApp, setCreatedApp] = useState<Application | null>(null);

  const [address, setAddress] = useState("");
  const [activityType, setActivityType] = useState("");
  const [fundingPurpose, setFundingPurpose] = useState("");
  const [amount, setAmount] = useState("");
  const [repaymentPeriodValue, setRepaymentPeriodValue] = useState("");
  const [agreed, setAgreed] = useState(false);

  const today = new Date().toLocaleDateString("en-US");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError("");

    try {
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          address,
          activityType,
          fundingPurpose,
          amount,
          repaymentPeriodValue,
          repaymentPeriodUnit: "months",
          notes: "",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setSubmitError(data.error || "An error occurred");
        return;
      }

      setCreatedApp(data);
    } catch {
      setSubmitError("Connection error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (createdApp) {
    return (
      <Card>
        <CardHeader>
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <CheckCircle className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-center text-xl">Application Submitted Successfully</CardTitle>
          <CardDescription className="text-center">
            Reference Number: <span className="font-bold text-foreground text-lg direction-ltr inline-block">{createdApp.referenceNumber}</span>
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <div className="bg-muted/50 rounded-lg p-4 text-start space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Activity:</span><span className="font-medium">{createdApp.activityType}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Purpose:</span><span className="font-medium">{createdApp.fundingPurpose}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Amount:</span><span className="font-medium">{parseFloat(createdApp.amount).toLocaleString("en-US")} SDG</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Status:</span><span className="font-medium text-primary">{getStatusLabel(createdApp.status)}</span></div>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button variant="outline" onClick={() => router.push("/")}>Back to Home</Button>
          <Button onClick={() => router.push(`/applications/${createdApp.id}`)}>
            <FileCheck className="h-4 w-4" />View Application Details
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Financing Application Form</CardTitle>
        <CardDescription>Please fill in the application details below</CardDescription>
      </CardHeader>
      <CardContent>
        <form id="apply-form" onSubmit={handleSubmit} className="space-y-6">
          <div>
            <h3 className="font-semibold mb-4">Applicant Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Applicant Name</label>
                <input value={userName} disabled className="w-full h-10 px-3 rounded-md border bg-muted/50 text-sm text-muted-foreground" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">ID/Passport Number</label>
                <input value={userNationalId} disabled className="w-full h-10 px-3 rounded-md border bg-muted/50 text-sm text-muted-foreground" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Phone Number</label>
                <input value={userPhone} disabled className="w-full h-10 px-3 rounded-md border bg-muted/50 text-sm text-muted-foreground" />
              </div>
            </div>
          </div>

          <hr className="border-border" />

          <div>
            <h3 className="font-semibold mb-4">Application Details</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Address</label>
                <input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="City, District, Street"
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 underline-dots"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">Activity Type</label>
                <input
                  value={activityType}
                  onChange={(e) => setActivityType(e.target.value)}
                  placeholder="e.g., Agriculture, Trade, Manufacturing..."
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 underline-dots"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">Financing Purpose</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {FUNDING_PURPOSES.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setFundingPurpose(p)}
                      className={`h-10 rounded-md border text-sm font-medium transition-colors cursor-pointer ${
                        fundingPurpose === p
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-input bg-background hover:border-primary/50"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">Requested Financing Amount</label>
                <input
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Amount in SDG"
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 underline-dots"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">Proposed Repayment Period (in months)</label>
                <input
                  value={repaymentPeriodValue}
                  onChange={(e) => setRepaymentPeriodValue(e.target.value)}
                  placeholder="Number of months"
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 underline-dots"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">Repayment Sources</label>
                <input
                  value="Expected project revenue"
                  disabled
                  className="w-full h-10 px-3 rounded-md border bg-muted/50 text-sm text-muted-foreground"
                />
              </div>
            </div>
          </div>

          <hr className="border-border" />

          <div className="bg-muted/30 rounded-lg p-4">
            <p className="text-sm leading-relaxed text-muted-foreground mb-4">
              I hereby commit to using the financing amount for the specified purposes above, and to comply
              with all terms and conditions of the financing entity, and to repay the installments on time.
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground mb-3">
              Thank you for your cooperation, and I hope you will kindly approve my application.
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Please accept my highest respects and appreciation.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Name</label>
              <input value={userName} disabled className="w-full h-10 px-3 rounded-md border bg-muted/50 text-sm text-muted-foreground" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Date</label>
              <input value={today} disabled className="w-full h-10 px-3 rounded-md border bg-muted/50 text-sm text-muted-foreground" />
            </div>
          </div>

          <div className="flex items-start gap-2">
            <input
              type="checkbox"
              id="agree"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-input cursor-pointer"
            />
            <label htmlFor="agree" className="text-sm text-muted-foreground leading-relaxed cursor-pointer">
              I certify that all information provided in this application is accurate and I bear full responsibility for it.
            </label>
          </div>

          {submitError && (
            <div className="rounded-md bg-destructive/10 border border-destructive/30 p-3">
              <p className="text-sm text-destructive">{submitError}</p>
            </div>
          )}
        </form>
      </CardContent>
      <CardFooter>
        <Button
          type="submit"
          form="apply-form"
          className="w-full"
          size="lg"
          disabled={isSubmitting || !agreed}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Submitting...
            </>
          ) : (
            "Submit Application"
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
