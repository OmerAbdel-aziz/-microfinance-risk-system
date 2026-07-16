import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Quote } from "lucide-react";
import { partners } from "@/lib/data/partners";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  return partners.map((p) => ({ id: p.id }));
}

export default async function PartnerDetailPage({ params }: Props) {
  const { id } = await params;
  const partner = partners.find((p) => p.id === id);

  if (!partner) {
    notFound();
  }

  return (
    <div>
      <div className="relative text-white">
        <img
          src={partner.image}
          alt={partner.projectName}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/50" />
        <div className="container mx-auto px-4 py-16 md:py-24 relative">
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-sm text-white/80 hover:text-white transition-colors mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <div className="flex items-center gap-3 mb-4">
            <span className="text-3xl">{partner.logo}</span>
            <span className="text-white/80 text-sm">{partner.name}</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-3">
            {partner.projectName}
          </h1>
          <p className="text-white/80 max-w-2xl leading-relaxed">
            {partner.brief}
          </p>
          <span className="inline-block mt-4 text-xs font-medium bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full">
            {partner.category}
          </span>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        <div className="max-w-3xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            <div className="md:col-span-2">
              <h2 className="text-2xl font-bold mb-4">About the Project</h2>
              {partner.description.split("\n\n").map((paragraph, i) => (
                <p
                  key={i}
                  className="text-muted-foreground leading-relaxed mb-4"
                >
                  {paragraph}
                </p>
              ))}
            </div>
            <div>
              <Card>
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-3">Partner</h3>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-2xl">{partner.logo}</span>
                    <span className="font-bold">{partner.name}</span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {partner.partnerInfo}
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="mb-16">
            <h2 className="text-2xl font-bold mb-8 text-center">
              Success Stories
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {partner.successStories.map((story, i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <Quote className="h-8 w-8 text-primary/20 mb-3" />
                    <p className="text-muted-foreground leading-relaxed mb-4">
                      {story.story}
                    </p>
                    <div className="border-t pt-3">
                      <p className="font-semibold text-sm">{story.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {story.role}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <div className="text-center bg-primary/5 rounded-xl p-8">
            <h2 className="text-xl font-semibold mb-3">
              Interested in this project?
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Sign in to verify your eligibility and submit a financing application that suits you.
            </p>
            <Link href="/login">
              <Button>Apply Now</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
