import {
  Stethoscope,
  GraduationCap,
  Car,
  Wrench,
  ShoppingBag,
  Sprout,
  UtensilsCrossed,
  Warehouse,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";

const products = [
  {
    icon: GraduationCap,
    title: "Education Financing",
    description:
      "Cover tuition fees, purchase books and educational supplies, and support training courses to develop professional skills.",
  },
  {
    icon: Stethoscope,
    title: "Healthcare Financing",
    description:
      "Cover medical treatment costs, surgical operations, and purchase essential medicines and medical supplies.",
  },
  {
    icon: Car,
    title: "Transportation Financing",
    description:
      "Purchase a personal vehicle or small transport vehicle used as an income source such as tuk-tuk or delivery truck.",
  },
  {
    icon: UtensilsCrossed,
    title: "Food Business Financing",
    description:
      "Support food production and sales projects, bakeries, small restaurants, and mobile food carts.",
  },
  {
    icon: Sprout,
    title: "Agriculture Financing",
    description:
      "Finance smallholder farmers to purchase seeds, fertilizers, and agricultural equipment, and support livestock and poultry projects.",
  },
  {
    icon: ShoppingBag,
    title: "Trade Financing",
    description:
      "Purchase goods for retail or wholesale trade, support small shops and commercial stalls, and working capital.",
  },
  {
    icon: Wrench,
    title: "Handicrafts Financing",
    description:
      "Support artisans and small workshop owners to purchase equipment and raw materials and expand their productive workshops.",
  },
  {
    icon: Warehouse,
    title: "Home Improvement Financing",
    description:
      "Finance renovation, expansion, and home maintenance work, or build additional facilities to improve living conditions.",
  },
];

export default function ProductsPage() {
  return (
    <div className="container mx-auto px-4 py-16 md:py-20">
      <div className="max-w-3xl mx-auto text-center mb-16">
        <h1 className="text-3xl md:text-4xl font-bold mb-4">
          Products & Projects
        </h1>
        <p className="text-muted-foreground leading-relaxed">
          We offer a diverse range of microfinance products designed to meet the needs of
          employees and small business owners. All our products are compliant with Islamic
          Sharia principles.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {products.map((product) => (
          <Card key={product.title} className="text-center">
            <CardHeader>
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <product.icon className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-lg">{product.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="leading-relaxed">
                {product.description}
              </CardDescription>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
