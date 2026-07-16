"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { LogIn, Shield, Loader2, FlaskConical } from "lucide-react";

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [mockLoading, setMockLoading] = useState(false);

  const handleLogin = async () => {
    setIsLoading(true);
    await signIn("sudapass", { callbackUrl: "/" });
  };

  const handleMockLogin = async () => {
    setMockLoading(true);
    const result = await signIn("mock-login", {
      redirect: false,
    });
    if (result?.ok) {
      window.location.href = "/";
    } else {
      setMockLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-16 md:py-20">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-8">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Shield className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold mb-3">
            Sign In
          </h1>
          <p className="text-muted-foreground leading-relaxed">
            Sign in to verify your identity and submit your financing application
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-center">
              Sign in via Sudapass
            </CardTitle>
            <CardDescription className="text-center">
              Your identity will be automatically verified and matched against the employee
              registry to confirm your financing eligibility.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              className="w-full"
              size="lg"
              onClick={handleLogin}
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <LogIn className="h-5 w-5" />
              )}
              Sign in via Sudapass
            </Button>
            <p className="text-xs text-muted-foreground text-center mt-4 leading-relaxed">
              By signing in, you agree to the verification of your identity and employment
              data to determine your financing eligibility.
            </p>
          </CardContent>
        </Card>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-background px-2 text-muted-foreground">
              For testing and development
            </span>
          </div>
        </div>

        <Card className="border-dashed border-amber-500/30 bg-amber-500/5">
          <CardContent className="p-5">
            <div className="flex items-start gap-3 mb-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-500/10">
                <FlaskConical className="h-4 w-4 text-amber-600" />
              </div>
              <div>
                <p className="text-sm font-medium">Demo Login</p>
                <p className="text-xs text-muted-foreground">
                  Uses dummy user data for testing. No Sudapass connection required.
                </p>
              </div>
            </div>
            <Button
              className="w-full"
              variant="outline"
              onClick={handleMockLogin}
              disabled={mockLoading}
            >
              {mockLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <FlaskConical className="h-4 w-4" />
              )}
              Demo Login (Ahmed Mohamed Ali)
            </Button>
          </CardContent>
        </Card>

        <div className="mt-8 text-center">
          <p className="text-sm text-muted-foreground leading-relaxed">
            Identity verification is handled through the Sudapass platform, and your
            employment eligibility is verified automatically. We do not retain a copy of
            your identity data after the session ends.
          </p>
        </div>
      </div>
    </div>
  );
}
