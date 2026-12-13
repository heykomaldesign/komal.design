import type { Project } from "./projects";

/** One paragraph, or a "Bold lead - text" item. */
export type CsPara = string | { lead: string; text: string };

export type CsSection = {
  id: string;
  /** Index label, e.g. "About the brand" (numbered automatically: 01, 02 …). */
  label: string;
  heading: string;
  body: CsPara[];
  /** Layout of the images under the text: "wide" = full width, "half" = half width. */
  media: ("wide" | "half")[];
  /** Optional real images, same order as `media`. Missing → grey placeholder. */
  images?: string[];
};

export type CaseStudy = {
  /** Optional logo image (/public/...). Missing → initial in a black circle. */
  logo?: string;
  summary: string;
  meta: { label: string; value: string | string[] }[];
  testimonial: { quote: string; name: string; role: string; image?: string };
  liveUrl?: string;
  sections: CsSection[];
};

const SECTION_LABELS = [
  ["about", "About the brand"],
  ["challenge", "Challenge"],
  ["approach", "Approach"],
  ["deliverables", "Deliverables"],
  ["design-details", "Design Details"],
  ["outcome", "Outcome"],
] as const;

const cx = (f: string) => `/images/work/catalyx/${f}.jpg`;

const MEDIA: CsSection["media"][] = [
  ["half", "half", "wide"],
  ["wide", "half", "half"],
  ["half", "half", "half", "half"],
  ["wide", "half", "half"],
  ["half", "half", "half", "half"],
  ["wide", "half", "half"],
];

/** Real, written case studies — keyed by slug. Everything else uses the placeholder template. */
const written: Record<string, CaseStudy> = {
  catalyx: {
    summary:
      "I designed the entire Catalyx Space website concept to help prospective customers evaluate ReX and give investors a clear starting point for understanding the technology, the team and the business behind it.",
    meta: [
      { label: "Role", value: "Website Redesign" },
      { label: "Client", value: "Catalyx" },
      { label: "Year", value: "2026" },
      { label: "Industry", value: "Space & Technology" },
      { label: "Services", value: ["Web design", "UI design", "Art & Animation direction"] },
    ],
    testimonial: {
      quote:
        "They’ve been incredible at capturing the core of our mission and turning it into a perfectly represented creative direction.",
      name: "Rifath Shaarook",
      role: "Co-Founder & CEO",
      image: "/images/clients/catalyx.jpg",
    },
    sections: [
      {
        id: "about",
        label: "About the brand",
        heading: "Bringing Heavy cargo back from orbit",
        body: [
          "Catalyx Space is developing ReX, a family of vehicles designed to bring cargo back from low Earth orbit. The website introduces the technology and gives prospective customers, partners and investors ways to learn about the missions, the people and the company behind it.",
        ],
        media: MEDIA[0],
        images: [cx("packaging"), cx("packaging"), cx("packaging")],
      },
      {
        id: "challenge",
        label: "Challenge",
        heading: "One website for mission customers and investors",
        body: [
          "A prospective customer wants to know whether ReX could support their mission. An investor wants to understand what makes the technology distinctive, where it could be used and who is building it. I needed to give both audiences enough context to understand orbital cargo return, then make the details relevant to each easy to find.",
        ],
        media: MEDIA[1],
        images: [cx("website"), cx("website"), cx("website")],
      },
      {
        id: "approach",
        label: "Approach",
        heading: "Start with what comes back from space",
        body: [
          "A prospective customer wants to know whether ReX could support their mission. An investor wants to understand what makes the technology distinctive, where it could be used and who is building it.",
          "I needed to give both audiences enough context to understand orbital cargo return, then make the details relevant to each easy to find.",
        ],
        media: MEDIA[2],
        images: [cx("billboard"), cx("moss"), cx("phone"), cx("website")],
      },
      {
        id: "deliverables",
        label: "Deliverables",
        heading: "A full website concept for commercial and investor audiences",
        body: [
          {
            lead: "Product and technology",
            text: "A ReX introduction, a side-by-side technical comparison and payload visuals that use shipping containers to show scale.",
          },
          {
            lead: "B2B enquiries",
            text: "Use cases and a mission manifest where prospective customers can review vehicle options, check available mission details and find a route to enquire.",
          },
          {
            lead: "Investor information",
            text: "A funding announcement, founder and team information, company updates and press coverage that give investors context on the technology, the people and the business.",
          },
          {
            lead: "Site navigation",
            text: "Routes to Team, Careers, Updates and Media, with contact and enquiry options for visitors ready to start a conversation.",
          },
        ],
        media: MEDIA[3],
        images: [cx("website"), cx("website"), cx("website")],
      },
      {
        id: "design-details",
        label: "Design Details",
        heading: "A full website concept for commercial and investor audiences",
        body: [
          {
            lead: "Make payload scale easy to picture",
            text: "Showing ReX–Heavy and ReX–Super Heavy alongside one- and two-container examples gives readers a sense of scale before they read the specifications.",
          },
          {
            lead: "Help prospective customers assess mission fit",
            text: "I gave the mission manifest a repeatable layout so readers can compare entries without hunting for the same details on each card. Vehicle name, payload capacity where available, launch information and booking status sit together. That makes it easier to see which option warrants an enquiry.",
          },
          {
            lead: "Give investors a route from the product to the company",
            text: "Used the ReX story as the shared entry point. A funding announcement near the top gives investors a direct route to that update. Farther down, founder information and press coverage let them explore who is building ReX and follow the company’s progress before a conversation.",
          },
        ],
        media: MEDIA[4],
        images: [cx("website"), cx("website"), cx("website"), cx("website")],
      },
      {
        id: "outcome",
        label: "Outcome",
        heading: "A website that supports commercial and fundraising conversations",
        body: [
          "The concept gives prospective customers a way to explore vehicle capabilities and mission options before making an enquiry.",
          "It gives investors a single place to understand what Catalyx is building, where the technology could be applied, and who is behind it.",
        ],
        media: MEDIA[5],
        images: [cx("website"), cx("website"), cx("website")],
      },
    ],
  },
};

/** Placeholder case study for every project that has no written content yet. */
function placeholder(p: Project): CaseStudy {
  return {
    summary: `Placeholder summary — ${p.desc}`,
    meta: [
      { label: "Role", value: "Role placeholder" },
      { label: "Client", value: p.title },
      { label: "Year", value: "2026" },
      { label: "Industry", value: p.tags[0] ?? "Industry" },
      { label: "Services", value: ["Service one", "Service two", "Service three"] },
    ],
    testimonial: {
      quote: "Client testimonial placeholder — a short line about working together.",
      name: "Client Name",
      role: "Role, Company",
    },
    sections: SECTION_LABELS.map(([id, label], i) => ({
      id,
      label,
      heading: `${label} — heading placeholder`,
      body: [
        `Placeholder copy for “${label.toLowerCase()}” on the ${p.title} case study. Replace this text with the real story: a few short sentences that set the context for the images below.`,
        ...(i % 2 === 1
          ? [`A second placeholder paragraph for ${p.title}. Keep each paragraph to two or three lines.`]
          : []),
      ],
      media: MEDIA[i],
    })),
  };
}

export function getCaseStudy(p: Project): CaseStudy {
  return written[p.slug] ?? placeholder(p);
}
