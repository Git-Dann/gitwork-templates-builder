export type KitId = "saas" | "portfolio" | "marketing";

export type Kit = {
  id: KitId;
  name: string;
  tagline: string;
  blurb: string;
  /** Tailwind classes for the kit's accent fill. Ink text sits on all three. */
  accent: string;
  bestFor: string;
};

export const kits: Kit[] = [
  {
    id: "saas",
    name: "SaaS",
    tagline: "Product sites that have to sell a subscription",
    blurb:
      "Pricing with a monthly/annual switch, a feature grid, a metric-led hero. Built for products where the plan comparison is the page that converts.",
    accent: "bg-lime",
    bestFor: "Seed-stage products, internal tools going public",
  },
  {
    id: "portfolio",
    name: "Portfolio",
    tagline: "Work-first sites for people who make things",
    blurb:
      "A project grid that survives real image sizes, case-study headers with client metadata, and an availability strip that is easy to keep current.",
    accent: "bg-coral",
    bestFor: "Studios, designers, photographers, architects",
  },
  {
    id: "marketing",
    name: "Marketing",
    tagline: "Campaign and brochure sites that ship this week",
    blurb:
      "Announcement hero, testimonial wall, an FAQ that is actually accessible, and a newsletter capture block ready to point at whatever ESP the client uses.",
    accent: "bg-sky",
    bestFor: "Launches, events, brochure rebuilds",
  },
];

export const kitById = (id: KitId) => kits.find((kit) => kit.id === id)!;
