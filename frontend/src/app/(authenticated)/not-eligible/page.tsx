import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { ShieldOff, ArrowLeft } from "lucide-react";

export default async function NotEligiblePage() {
  return (
    <div className="container mx-auto px-4 py-16 md:py-20">
      <div className="max-w-md mx-auto text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-destructive/10">
          <ShieldOff className="h-10 w-10 text-destructive" />
        </div>

        <h1 className="text-2xl md:text-3xl font-bold mb-4">
          Sorry, You Are Not Eligible
        </h1>
        <p className="text-muted-foreground leading-relaxed mb-8">
          We were unable to confirm your eligibility for financing. To apply for financing,
          you must be an active employee at one of the accredited employers.
        </p>

        <Card className="text-start mb-8">
          <CardHeader>
            <CardTitle className="text-lg">What Can You Do?</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold mt-0.5">•</span>
                Make sure you are using the correct Sudapass account linked to your
                ID number.
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold mt-0.5">•</span>
                Contact your employer&apos;s HR department to verify your data is registered.
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold mt-0.5">•</span>
                If you believe there is an error, you can contact the support team.
              </li>
            </ul>
          </CardContent>
        </Card>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Button>
          </Link>
          <Link href="/contact">
            <Button>Contact Support</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
