/** Single source of truth for the Work page and the homepage's featured projects. */
export type Project = {
  title: string;
  /** URL slug → /work/[slug] (generated from the title). */
  slug: string;
  desc: string;
  tags: string[];
  /** External live website URL. */
  externalUrl?: string;
  /** Blurred backdrop (always shown). */
  bg: string;
  /** Tall full-page screenshot: sits inset by default and slides up on hover. */
  shot?: string;
};

const w = (f: string) => `/images/work/${f}`;

/* To finish a project that has no screenshot yet, drop the tall image into
   /public/images/work/ and set `shot`. */
const base: Omit<Project, "slug">[] = [
  {
    title: "Catalyx",
    desc: "A website introducing orbital return technology and the mission to bring heavy cargo back from space.",
    tags: ["Space & technology", "B2B"],
    bg: w("catalyx-bg.jpg"),
    shot: w("catalyx-shot.jpg"),
  },
  {
    title: "Mecnex",
    desc: "A fashion e-commerce website built around discovering new collections and everyday clothing essentials.",
    tags: ["Ecommerce - Clothing", "B2C"],
    externalUrl: "https://mecnex.com/",
    bg: w("mecnex-bg.jpg"),
    shot: w("mecnex-shot.jpg"),
  },
  {
    title: "Culturex",
    desc: "Redesigned CultureX, an AI-powered influencer marketing platform that helps brands discover creators.",
    tags: ["Saas", "B2B"],
    bg: w("culturex-bg.jpg"),
    shot: w("culturex-shot.jpg"),
  },
  {
    title: "Navjyoti India Foundation",
    desc: "Redesigning the digital experience of Dr. Kiran Bedi's foundation, making its initiatives, programmes.",
    tags: ["NGO - Nonprofit"],
    externalUrl: "https://navjyoti.org.in/",
    bg: w("navjyoti-bg.jpg"),
    shot: w("navjyoti-shot.jpg"),
  },
  {
    title: "Welhire",
    desc: "WelHire writes the JD, ranks every CV against it, and runs a live AI interview with each shortlisted candidate.",
    tags: ["Saas", "B2B"],
    bg: w("welhire-bg.jpg"),
    shot: w("welhire-shot.jpg"),
  },
  {
    title: "Samiah",
    desc: "A real estate website presenting residential communities, townships,& institutional developments.",
    tags: ["Real Estate"],
    externalUrl: "https://samiah-7e440a.webflow.io/",
    bg: w("samiah-bg.jpg"),
    shot: w("samiah-shot.jpg"),
  },
  {
    title: "Mimber Academy",
    desc: "An education website presenting a values-led approach to supporting schools, educators, and communities.",
    tags: ["Education"],
    externalUrl: "https://mimber.co/",
    bg: w("mimber-bg.jpg"),
    shot: w("mimber-shot.jpg"),
  },
  {
    title: "Dateswala",
    desc: "It's about changing the concept and the way healthy eating is viewed.",
    tags: ["Food Industry", "B2C"],
    externalUrl: "https://dateswala.com/",
    bg: w("dateswala-bg.jpg"),
    shot: w("dateswala-shot.jpg"),
  },
  {
    title: "Coralis",
    desc: "Explains how AI-supported tools bring classroom activities, learning progress & school-wide.",
    tags: ["Education"],
    externalUrl: "https://coralis.ai/",
    bg: w("coralis-bg.jpg"),
    shot: w("coralis-shot.jpg"),
  },
  {
    title: "Royal Mirage",
    desc: "A real estate website showcasing Dubai developments, lifestyle communities, and contracting expertise.",
    tags: ["Real Estate"],
    bg: w("mirage-bg.jpg"),
    shot: w("mirage-shot.jpg"),
  },
  {
    title: "Ermazd",
    desc: "A multimedia production website showcasing recording, mixing, and post-production services.",
    tags: ["Music Industry"],
    bg: w("ermazd-bg.jpg"),
    shot: w("ermazd-shot.jpg"),
  },
];

export const slugify = (t: string) =>
  t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

/* Hidden for now: not shown in Featured / Work / "other cases", and their case-study
   pages are not generated. To bring one back, delete its title from this list. */
const HIDDEN_TITLES = ["Catalyx", "Culturex", "Welhire"];

export const projects: Project[] = base
  .filter((p) => !HIDDEN_TITLES.includes(p.title))
  .map((p) => ({ ...p, slug: slugify(p.title) }));

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
