import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import ApplyForm from "@/components/apply/ApplyForm";

export default async function ApplyPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="container mx-auto px-4 py-12 md:py-16">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold">
            Apply for Financing
          </h1>
          <p className="text-muted-foreground mt-2 leading-relaxed">
            Hello {session.user.name}, please fill out the form below.
          </p>
        </div>

        <ApplyForm
          userName={session.user.name ?? ""}
          userPhone={""}
        />
      </div>
    </div>
  );
}
