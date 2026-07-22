import Link from "next/link";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { PartnersCarousel } from "@/components/PartnersCarousel";
import {
  ShieldCheck,
  Clock,
  FileCheck,
  HandCoins,
  Target,
  Eye,
  Scale,
  Users,
  Leaf,
  Shield,
} from "lucide-react";

const features = [
  {
    icon: ShieldCheck,
    title: "Trusted & Secure",
    description: "Your identity and data are protected with the highest standards of security and privacy.",
  },
  {
    icon: Clock,
    title: "Quick Application",
    description: "Complete your application entirely online in minutes without visiting a branch.",
  },
  {
    icon: FileCheck,
    title: "Seamless Experience",
    description: "We designed every step carefully to make the experience simple and clear, from first visit to receiving funding.",
  },
  {
    icon: HandCoins,
    title: "At Your Fingertips",
    description: "Financing solutions compliant with Islamic Sharia principles with flexible installments.",
  },
];

const steps = [
  {
    step: "1",
    title: "Create an Account",
    description: "Register with your email and password to get started.",
  },
  {
    step: "2",
    title: "Submit Your Application",
    description: "Fill out the application form and choose the financing amount and repayment period that suits you.",
  },
  {
    step: "3",
    title: "Track Your Application",
    description: "After submitting, you can track your application status anytime through the platform.",
  },
];

export default async function LandingPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  const isLoggedIn = !!session?.user;
  const applyHref = isLoggedIn ? "/apply" : "/login";

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 to-background">
        <div className="container mx-auto px-4 py-20 md:py-32">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground mb-6">
              Microfinance{" "}
              <span className="text-primary">At Your Fingertips</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8 leading-relaxed">
              A comprehensive digital financing platform that enables you to apply for microfinance easily
              and securely.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href={applyHref}>
                <Button size="lg" className="w-full sm:w-auto">
                  Apply Now
                </Button>
              </Link>
              <Link href="/process">
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  Learn the Steps
                </Button>
              </Link>
            </div>
          </div>
        </div>
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--color-primary)/10%,_transparent_70%)]" />
      </section>

      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Why MicroFin?</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            We provide a comprehensive digital financing experience that combines ease, security, and transparency.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature) => (
            <Card key={feature.title} className="text-center">
              <CardHeader>
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-lg">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="leading-relaxed">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="bg-muted/50 py-20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-5xl mx-auto">
            <div className="text-center md:text-start">
              <div className="flex items-center gap-3 mb-4 justify-center md:justify-start">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10">
                  <Target className="h-6 w-6 text-primary" />
                </div>
                <h2 className="text-2xl font-bold">Our Mission</h2>
              </div>
              <p className="text-muted-foreground leading-relaxed">
                Empowering individuals and small business owners with accessible digital financial services
                that are Sharia-compliant, contributing to improving their quality of life and achieving
                financial stability for them and their families.
              </p>
            </div>
            <div className="text-center md:text-start">
              <div className="flex items-center gap-3 mb-4 justify-center md:justify-start">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10">
                  <Eye className="h-6 w-6 text-primary" />
                </div>
                <h2 className="text-2xl font-bold">Our Vision</h2>
              </div>
              <p className="text-muted-foreground leading-relaxed">
                To be the leading platform in providing digital microfinance solutions in Sudan and the region,
                through technological innovation and effective partnership with financial institutions and employers.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <div className="flex items-center gap-3 mb-4 justify-center">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10">
              <Scale className="h-6 w-6 text-primary" />
            </div>
            <h2 className="text-3xl font-bold">Microfinance Policy</h2>
          </div>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            We operate under the Central Bank of Sudan policy to achieve financial inclusion and sustainability.
            Learn about the terms and conditions of microfinance.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {[
            {
              icon: Users,
              title: "Target Groups",
              description:
                "Micro-enterprise owners, artisans, working women, and youth interested in establishing economic activities.",
            },
            {
              icon: Shield,
              title: "Eligibility Requirements",
              description:
                "Sudanese nationality, 18 years or older, valid ID, existing economic activity, good credit reputation, and providing required guarantees.",
            },
            {
              icon: Leaf,
              title: "Financing Forms",
              description:
                "Murabaha, asset and raw material purchases, and production inputs, with commitment to use financing for the specified purpose.",
            },
          ].map((policy) => (
            <Card key={policy.title} className="text-center">
              <CardHeader>
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <policy.icon className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-lg">{policy.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="leading-relaxed">
                  {policy.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="text-center mt-8">
          <Link href="/policies">
            <Button variant="outline" size="lg">
              View Full Policy
            </Button>
          </Link>
        </div>
      </section>

      <section className="bg-muted/50 py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">How to Get Started?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Three simple steps to get the financing you need.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {steps.map((item) => (
              <div key={item.step} className="text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground text-xl font-bold">
                  {item.step}
                </div>
                <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-20">
        <div className="max-w-2xl mx-auto text-center bg-primary/5 rounded-2xl p-10">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-muted-foreground mb-6 leading-relaxed">
            Create an account to submit your financing application. The process is simple,
            secure, and takes only a few minutes.
          </p>
          <Link href={applyHref}>
            <Button size="lg">Apply Now</Button>
          </Link>
        </div>
      </section>
    </>
  );
}
