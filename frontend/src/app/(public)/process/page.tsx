import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { FileText, UserCheck, ClipboardList, Bell, CheckCircle } from "lucide-react";

const steps = [
  {
    icon: UserCheck,
    title: "Sign in via Sudapass",
    description:
      "Sign in using your Sudapass account. We will verify your identity automatically and confirm that you are an active employee at an accredited employer. This process requires no action from you.",
  },
  {
    icon: ClipboardList,
    title: "Fill Out the Application Form",
    description:
      "After verifying your identity, fill out the electronic application form. You will need to specify the desired financing amount, the purpose of financing, and the repayment period. All fields are clear and straightforward.",
  },
  {
    icon: FileText,
    title: "Review and Confirm Your Application",
    description:
      "Before final submission, you will see a complete summary of your application. This is a deliberate step to ensure transparency and enable you to review all details before committing.",
  },
  {
    icon: Bell,
    title: "Track Your Application Status",
    description:
      "After submitting, you can track your application status anytime through the &quot;My Applications&quot; page. You will see the current application status with a complete timeline of all updates.",
  },
  {
    icon: CheckCircle,
    title: "Receive Your Financing",
    description:
      "When your application is approved, you will be notified immediately. The financing amount will be disbursed according to the approved procedures, and the agreed repayment schedule will begin.",
  },
];

const requirements = [
  "Be an active employee at one of the accredited employers",
  "Have a Sudapass account for sign-in",
  "Not have an active (processing) financing application on the platform",
  "Complete the electronic application form in full",
];

export default function ProcessPage() {
  return (
    <div className="container mx-auto px-4 py-16 md:py-20">
      <div className="max-w-3xl mx-auto text-center mb-16">
        <h1 className="text-3xl md:text-4xl font-bold mb-4">
          How to Apply
        </h1>
        <p className="text-muted-foreground leading-relaxed">
          The application process is simple and fully digital. Follow the steps below to submit your
          financing application.
        </p>
      </div>

   

      <div className="max-w-3xl mx-auto space-y-8 mb-16">
        {steps.map((step, index) => (
          <div
            key={step.title}
            className="flex gap-5"
          >
            <div className="flex flex-col items-center">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <step.icon className="h-5 w-5" />
              </div>
              {index < steps.length - 1 && (
                <div className="w-px flex-1 bg-border my-2" />
              )}
            </div>
            <div className="pb-10">
              <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
              <p className="text-muted-foreground leading-relaxed text-sm">
                {step.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="max-w-2xl mx-auto bg-muted/50 rounded-xl p-8 mb-16">
        <h2 className="text-xl font-semibold mb-4">Basic Requirements</h2>
        <ul className="space-y-3">
          {requirements.map((req) => (
            <li key={req} className="flex items-start gap-3 text-sm">
              <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <span className="text-muted-foreground leading-relaxed">
                {req}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="text-center">
        <p className="text-muted-foreground mb-4">Ready to apply?</p>
        <Link href="/login">
          <Button size="lg">Start Your Application Now</Button>
        </Link>
      </div>
    </div>
  );
}
