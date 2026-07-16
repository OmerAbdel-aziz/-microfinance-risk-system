export interface Partner {
  id: string;
  name: string;
  logo: string;
  projectName: string;
  category: string;
  brief: string;
  description: string;
  partnerInfo: string;
  image: string;
  successStories: {
    name: string;
    role: string;
    story: string;
  }[];
}

export const partners: Partner[] = [
  {
    id: "agricultural-bank",
    name: "Agricultural Bank",
    logo: "🌾",
    projectName: "Smallholder Farmer Financing",
    category: "Agriculture",
    brief: "Accessible financing for purchasing seeds, fertilizers, and modern agricultural equipment to increase productivity",
    description:
      "A financing program in partnership with the Agricultural Bank to support smallholder farmers across Sudan's states. The program aims to finance the purchase of agricultural inputs including improved seeds, fertilizers, and pesticides, as well as providing modern agricultural equipment through financial leasing.\n\nThe program covers crops such as corn, wheat, sesame, groundnuts, and vegetables. It also includes financing for modern irrigation projects and solar energy systems to power pumps.",
    partnerInfo:
      "The Sudanese Agricultural Bank is one of the oldest financial institutions specializing in financing the agricultural sector. Established in 1974, it provides services through a wide network of branches covering all states of Sudan.",
    image:
      "https://images.unsplash.com/photo-1500595046743-cd271d694d30?w=1200&q=80",
    successStories: [
      {
        name: "Abdullah Ahmed",
        role: "Farmer - Al Jazirah State",
        story:
          "I used to farm a very small area because I couldn't afford to buy enough seeds and fertilizers. When I received the financing, I purchased improved seeds and fertilizer, and my production increased from 10 bags to 35 bags per season. Thank God, I was able to repay the loan and expand my farm.",
      },
      {
        name: "Fatima Osman",
        role: "Vegetable Farmer - Khartoum State",
        story:
          "With the financing, I was able to buy a solar-powered water pump. Before, I was irrigating by hand which was very exhausting. Now I farm a larger area and my income increased by 70%.",
      },
    ],
  },
  {
    id: "family-bank",
    name: "Family Bank",
    logo: "🏠",
    projectName: "Housing Improvement Financing",
    category: "Housing",
    brief: "Accessible loans for home renovation, building additional facilities, and improving living conditions for families",
    description:
      "A financing program in partnership with Family Bank targeting the improvement of living conditions for working families. The program includes financing renovation, expansion, and home maintenance work, as well as building additional facilities such as indoor bathrooms or kitchens.\n\nThe program also covers connecting water and electricity services to unserved homes, purchasing basic furniture for newly formed families, and financing the construction of small housing units.",
    partnerInfo:
      "Family Bank is a leading financial institution in financing families and entrepreneurs. It focuses on providing innovative financing solutions for low-income families and small business owners.",
    image:
      "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1200&q=80",
    successStories: [
      {
        name: "Mohamed Ibrahim",
        role: "Government Employee",
        story:
          "Our house urgently needed roof and wall repairs. My salary wasn't enough to do everything at once. The financing allowed me to renovate the house and build an indoor bathroom for the first time. My family is very happy with the changes.",
      },
    ],
  },
  {
    id: "savings-bank",
    name: "Savings Bank",
    logo: "💰",
    projectName: "Small Business Financing",
    category: "Businesses",
    brief: "Working capital for small business owners and artisans to expand their commercial activities",
    description:
      "A financing program in partnership with the Savings and Social Development Bank aimed at supporting small business owners and artisans. The program provides working capital for purchasing goods and raw materials, and expanding shops and workshops.\n\nThe program particularly targets women working in home-based projects, and young graduates looking to start their own businesses. The financing also includes training on project management and marketing.",
    partnerInfo:
      "The Savings and Social Development Bank focuses on microfinance and social development. Established in 1995, it has extensive experience in financing small and medium enterprises in Sudan.",
    image:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?w=1200&q=80",
    successStories: [
      {
        name: "Sarah Hassan",
        role: "Tailoring Workshop Owner - Omdurman",
        story:
          "I started my project with one sewing machine in a small room. After receiving the financing, I bought two additional machines and opened a small workshop. Today I employ 4 workers and have many customers. The financing changed my life.",
      },
      {
        name: "Khaled Awad",
        role: "Grocery Store Owner - Bahri",
        story:
          "I used to buy goods in small quantities and couldn't compete on prices. The financing allowed me to buy in bulk and expand the store. My income doubled and I was able to hire someone to help me.",
      },
    ],
  },
  {
    id: "omdurman-bank",
    name: "Omdurman National Bank",
    logo: "🏛️",
    projectName: "Transportation Financing",
    category: "Transport",
    brief: "Accessible loans for purchasing private and public transport vehicles to improve mobility and generate income",
    description:
      "A financing program in partnership with Omdurman National Bank that provides financing for purchasing transportation vehicles. The program includes financing the purchase of private cars for employees, and commercial vehicles such as tuk-tuks and small transport trucks.\n\nThe program also covers financing the purchase of minibuses for public transport, and goods delivery vehicles, with flexible repayment options that suit the beneficiary's income.",
    partnerInfo:
      "Omdurman National Bank is one of the leading banks in Sudan, established in 1985, providing comprehensive banking services to individuals and companies through a wide network of branches.",
    image:
      "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=1200&q=80",
    successStories: [
      {
        name: "Omar Al-Tayeb",
        role: "Tuk-tuk Driver - Khartoum",
        story:
          "I used to work as a hired tuk-tuk driver and pay half my income to the owner. The financing allowed me to buy my own tuk-tuk. Thank God, my income increased and the monthly installment is less than what I used to pay.",
      },
    ],
  },
  {
    id: "cooperative-bank",
    name: "Cooperation Bank",
    logo: "🤝",
    projectName: "Cooperative Society Financing",
    category: "Cooperatives",
    brief: "Group financing for production and consumer cooperatives to strengthen joint work",
    description:
      "A financing program in partnership with the Agricultural Cooperation Bank aimed at supporting cooperatives in both production and consumption sectors. The program provides group financing with favorable terms.\n\nThe financing includes support for dairy producer associations, fishermen's associations, artisan associations, and consumer cooperatives in neighborhoods. The program relies on a mutual guarantee system among association members.",
    partnerInfo:
      "The Agricultural Cooperation Bank is a financial institution specializing in financing cooperatives and the agricultural sector. It provides services through branches in major agricultural states.",
    image:
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&q=80",
    successStories: [
      {
        name: "White Nile Dairy Producers Association",
        role: "25 Members",
        story:
          "Our association used to produce 200 liters of milk per day with difficulty. The financing allowed us to buy refrigeration equipment and manufacturing equipment. Our production reached 500 liters per day and we were able to reach new markets for our products.",
      },
    ],
  },
];
