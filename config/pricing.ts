export interface Feature {
  text: string | React.ReactNode;
  tooltip?: string;
}

export interface PlanConfig {
  id: "BASIC" | "STANDARD" | "PRO";
  name: string;
  title: string;
  description: string;
  price: number;
  priceDisplay: string;
  monthlyPrice: string;
  credits: number;
  features: Feature[];
  popular?: boolean;
  bestOffer?: boolean;
  color?: "default" | "success" | "primary" | "warning";
}

export interface CreditPackage {
  id: string;
  price: number;
  credits: number;
  originalCredits: number;
  bonus: number;
  popular?: boolean;
  badge?: string;
}

export interface CreditUsage {
  name: string;
  credits: number;
  icon: React.ReactNode;
}

export interface StudioPlan {
  id: "STUDIO";
  name: string;
  title: string;
  description: string;
  price: string;
  requiresContact: boolean;
  color: string;
}

// Plan configurations
export const PLAN_CONFIGS: Record<string, PlanConfig> = {
  BASIC: {
    id: "BASIC",
    name: "Basic Plan",
    title: "Basic Plan (Free)",
    description:
      "Ideal if you're just starting out or experimenting before going premium",
    price: 0,
    priceDisplay: "Free",
    monthlyPrice: "$0/month",
    credits: 500,
    features: [
      { text: "Free to generate" },
      { text: "Download with a watermark" },
      { text: "No credits needed" },
      { text: "Users can generate one full movie trailer" },
      { text: "Low-resolution export (720p)" },
      { text: "Save and edit draft once per project" },
    ],
    color: "default",
    popular: false,
  },
  STANDARD: {
    id: "STANDARD",
    name: "Standard Plan",
    title: "Standard Plan",
    description:
      "Best for creators—no watermarks, HD exports, and 1000 monthly credits.",
    price: 20,
    priceDisplay: "$20",
    monthlyPrice: "$20/month",
    credits: 1000,
    features: [
      { text: "Unlimited video & trailer generation" },
      { text: "No watermark on downloads" },
      { text: "1000 credits every month" },
      { text: "Project history & draft access" },
      { text: "AI voiceovers included" },
      { text: "Export in HD (1080p)" },
      { text: "Standard-speed generation" },
    ],
    color: "success",
    popular: true,
  },
  PRO: {
    id: "PRO",
    name: "Pro Plan",
    title: "Pro Plan",
    description:
      "For power users—fastest speed, 5000 credits, and full access.",
    price: 50,
    priceDisplay: "$50",
    monthlyPrice: "$50/month",
    credits: 5000,
    features: [
      { text: "Faster speed" },
      { text: "5000 credits every month" },
      { text: "Top-tier priority queue" },
      { text: "No watermark" },
      { text: "Advanced controls unlocked" },
      { text: "Early access to new features" },
      { text: "Export in HD & above (1080p+)" },
      { text: "Multi-format export options" },
      { text: "Monthly credit pack or pay-as-you-go" },
    ],
    color: "primary",
    popular: false,
    bestOffer: true,
  },
};

// Studio/Enterprise plan
export const STUDIO_PLAN: StudioPlan = {
  id: "STUDIO",
  name: "Studio Plan",
  title: "Personal Studio Plan / Enterprise Plan",
  description:
    "A premium, tailored experience for brands or creators with large-scale needs. Reach out to build your custom plan maximum flexibility, priority service, and all the power you'll ever need",
  price: "Contact Us",
  requiresContact: true,
  color: "warning",
};

// Credit packages for purchase
export const CREDIT_PACKAGES: CreditPackage[] = [
  {
    id: "starter",
    price: 10,
    credits: 300,
    originalCredits: 250,
    bonus: 50,
    badge: "STARTER",
  },
  {
    id: "popular",
    price: 20,
    credits: 800,
    originalCredits: 600,
    bonus: 200,
    popular: true,
    badge: "POPULAR",
  },
  {
    id: "value",
    price: 50,
    credits: 4000,
    originalCredits: 3200,
    bonus: 800,
    badge: "BEST VALUE",
  },
  {
    id: "premium",
    price: 100,
    credits: 10000,
    originalCredits: 8000,
    bonus: 2000,
    badge: "PREMIUM",
  },
];

// Top-up options for pricing page
export const TOP_UP_OPTIONS = [
  { price: "$10", credits: 300, prevCredits: 200 },
  { price: "$20", credits: 800, prevCredits: 400 },
  { price: "$50", credits: 4000, prevCredits: 1200 },
  { price: "$100", credits: 10000, prevCredits: 2500 },
];

// Credit usage breakdown
export const CREDIT_USAGE: Omit<CreditUsage, "icon">[] = [
  { name: "Image Generation", credits: 1 },
  { name: "Video Generation", credits: 20 },
  { name: "Audio Generation", credits: 5 },
];

// Utility functions
export const getPlanConfig = (planId: string): PlanConfig | null => {
  return PLAN_CONFIGS[planId] || null;
};

export const getAllPlans = (): PlanConfig[] => {
  return Object.values(PLAN_CONFIGS);
};

export const getPopularPlan = (): PlanConfig | null => {
  return Object.values(PLAN_CONFIGS).find((plan) => plan.popular) || null;
};

export const getBestOfferPlan = (): PlanConfig | null => {
  return Object.values(PLAN_CONFIGS).find((plan) => plan.bestOffer) || null;
};

export const getCreditPackageById = (id: string): CreditPackage | null => {
  return CREDIT_PACKAGES.find((pkg) => pkg.id === id) || null;
};

export const getPopularCreditPackage = (): CreditPackage | null => {
  return CREDIT_PACKAGES.find((pkg) => pkg.popular) || null;
};

// Plan details extraction for transactions
export const getPlanDetailsFromPrice = (amount: number, operation?: string) => {
  // Check operation type first to determine if it's a plan or credit purchase
  if (operation) {
    const operationLower = operation.toLowerCase();

    // If operation indicates it's a credit purchase, look for credit packages first
    if (
      operationLower.includes("credit") &&
      operationLower.includes("purchase")
    ) {
      const creditPackage = CREDIT_PACKAGES.find((pkg) => pkg.price === amount);

      if (creditPackage) {
        return {
          planName: "Credit Purchase",
          planId: creditPackage.id,
          credits: `${creditPackage.credits.toLocaleString()} credits`,
          originalCredits: `${creditPackage.originalCredits.toLocaleString()} credits`,
          bonusCredits: `+${creditPackage.bonus.toLocaleString()} bonus`,
          price: creditPackage.price,
          type: "credit_purchase",
          badge: creditPackage.badge,
          popular: creditPackage.popular,
        };
      }
    }

    // If operation indicates it's a plan subscription, look for plans first
    if (
      operationLower.includes("plan") ||
      operationLower.includes("subscription") ||
      operationLower.includes("renewal") ||
      operationLower.includes("upgrade")
    ) {
      const planByPrice = Object.values(PLAN_CONFIGS).find(
        (plan) => plan.price === amount,
      );

      if (planByPrice) {
        return {
          planName: planByPrice.title,
          planId: planByPrice.id,
          credits: `${planByPrice.credits.toLocaleString()} credits/month`,
          price: planByPrice.price,
          type: "subscription",
          badge: planByPrice.popular
            ? "POPULAR"
            : planByPrice.bestOffer
              ? "BEST OFFER"
              : undefined,
          color: planByPrice.color,
        };
      }
    }
  }

  // Fallback: Check plans first (existing behavior for backward compatibility)
  const planByPrice = Object.values(PLAN_CONFIGS).find(
    (plan) => plan.price === amount,
  );

  if (planByPrice) {
    return {
      planName: planByPrice.title,
      planId: planByPrice.id,
      credits: `${planByPrice.credits.toLocaleString()} credits/month`,
      price: planByPrice.price,
      type: "subscription",
      badge: planByPrice.popular
        ? "POPULAR"
        : planByPrice.bestOffer
          ? "BEST OFFER"
          : undefined,
      color: planByPrice.color,
    };
  }

  // Check if it's a credit package purchase
  const creditPackage = CREDIT_PACKAGES.find((pkg) => pkg.price === amount);

  if (creditPackage) {
    return {
      planName: "Credit Purchase",
      planId: creditPackage.id,
      credits: `${creditPackage.credits.toLocaleString()} credits`,
      originalCredits: `${creditPackage.originalCredits.toLocaleString()} credits`,
      bonusCredits: `+${creditPackage.bonus.toLocaleString()} bonus`,
      price: creditPackage.price,
      type: "credit_purchase",
      badge: creditPackage.badge,
      popular: creditPackage.popular,
    };
  }

  // Handle edge cases based on operation type
  if (operation) {
    const operationLower = operation.toLowerCase();

    if (
      operationLower.includes("plan") ||
      operationLower.includes("subscription")
    ) {
      return {
        planName: "Plan Subscription",
        planId: "unknown",
        credits: "Variable credits",
        price: amount,
        type: "subscription",
      };
    }

    if (operationLower.includes("credit")) {
      return {
        planName: "Credit Purchase",
        planId: "custom",
        credits: "Custom amount",
        price: amount,
        type: "credit_purchase",
      };
    }
  }

  // Fallback for unknown amounts
  return {
    planName: "Unknown Transaction",
    planId: "unknown",
    credits: "N/A",
    price: amount,
    type: "unknown",
  };
};
