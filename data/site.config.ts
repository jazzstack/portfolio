/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  SITE CONFIG — the single source of truth for every personal detail.
 * ─────────────────────────────────────────────────────────────────────────────
 *  Every value marked `SAMPLE` below is a placeholder. Replace it with your own
 *  information; the UI reads from this file and never hardcodes identity,
 *  contact, social, experience, education or service details anywhere else.
 */

export type SocialKey = "upwork" | "github" | "linkedin";

export type SocialLink = {
  key: SocialKey;
  label: string;
  handle: string;
  href: string;
};

export type StackGlyph = "next" | "tailwind" | "supabase";

export type StackItem = {
  name: string;
  role: string;
  note: string;
  glyph: StackGlyph;
};

export type Service = {
  id: string;
  title: string;
  summary: string;
  deliverables: string[];
  timeline: string;
  bestFor: string;
};

export type ExperienceItem = {
  role: string;
  company: string;
  period: string;
  location: string;
  summary: string;
  highlights: string[];
  current?: boolean;
};

export type EducationItem = {
  degree: string;
  field: string;
  institution: string;
  period: string;
  summary: string;
};

export type SkillGroup = {
  title: string;
  items: string[];
};

export type Principle = {
  title: string;
  body: string;
};

export type Fact = {
  value: string;
  label: string;
};

export type SiteConfig = {
  name: string;
  role: string;
  location: string;
  timezone: string;
  email: string;
  url: string;
  resumeUrl: string;
  availability: string;
  availabilityShort: string;
  responseTime: string;
  tagline: string;
  heroKicker: string;
  heroIntro: string;
  heroMeta: string;
  manifesto: string;
  manifestoNote: string;
  ctaTitle: string;
  ctaAccent: string;
  ctaBody: string;
  aboutIntro: string;
  aboutLead: string;
  aboutStory: string[];
  aboutClosing: string;
  principles: Principle[];
  facts: Fact[];
  stack: StackItem[];
  services: Service[];
  skills: SkillGroup[];
  experience: ExperienceItem[];
  education: EducationItem;
  socials: SocialLink[];
  budgetOptions: string[];
};

export const siteConfig: SiteConfig = {
  // ── Identity ──────────────────────────────────────────────────────────────
  name: "Shubhadeep Dutta",
  role: "Web Developer & Designer", // SAMPLE — your professional title
  location: "India", // SAMPLE — city/country shown in the UI
  timezone: "Asia/Kolkata", // SAMPLE — IANA timezone for the local clock
  email: "sd.shubhadeep@gmail.com",
  url: "https://shubhadeepdutta.example", // SAMPLE — replace with your production domain, no trailing slash
  resumeUrl: "/resume-sample.pdf", // SAMPLE — replace the PDF in /public or point to a hosted URL

  // ── Availability ──────────────────────────────────────────────────────────
  availability: "Available for select freelance projects", // SAMPLE
  availabilityShort: "Open to freelance", // SAMPLE
  responseTime: "Usually replies within 24 hours", // SAMPLE

  // ── Voice ─────────────────────────────────────────────────────────────────
  tagline:
    "I design and build web products that feel fast, clear and quietly alive.",
  heroKicker: "Independent web developer & designer",
  heroIntro:
    "I turn early ideas into fast, accessible interfaces — from the first wireframe to the last millisecond.",
  heroMeta: "Design engineer at heart. BCA graduate. Open-source core developer.",
  manifesto:
    "I close the gap between how a product *looks* and how it *works* — so the idea in your head is the thing people finally get to use.",
  manifestoNote: "Designer's eye. Engineer's hands. One person accountable.",
  ctaTitle: "Have an idea?",
  ctaAccent: "Let's make it feel inevitable.",
  ctaBody:
    "Tell me what you're building and where it's stuck. I'll reply with honest thoughts, a clear scope, and the next sensible step.",

  // ── About ─────────────────────────────────────────────────────────────────
  aboutIntro:
    "I'm a web developer and designer from India, building thoughtful products at the intersection of design and engineering.",
  aboutLead:
    "I care about the first impression and the fiftieth click. Good interfaces should feel obvious — and the engineering behind them should make that feel easy.",
  // SAMPLE — replace these three paragraphs with your own story.
  aboutStory: [
    "I started in computer applications, drawn less to theory and more to the moment an idea becomes something people can actually click. That curiosity turned into internships, a startup stint, and a habit of working across both sides of the screen.",
    "Today I work across design and development: shaping the flow, setting the type, writing the components, and watching the Lighthouse score. I care about hover states and hierarchy, but also about bundle size, keyboard focus and what happens on a slow connection.",
    "I'm one of four core developers behind OpenMouse, an open-source mouse configurator that configures gaming mice straight from the browser. It taught me how much craft lives in the details nobody sees — and how quickly a community notices when those details are right.",
    "Now I'm taking on freelance work through Upwork and directly with founders. I like clear scopes, short feedback loops, and shipping things that earn their place.",
  ],
  aboutClosing:
    "If you want a site that looks considered and behaves like it was built by someone who sweat the details, we'll get along.",
  // SAMPLE — your working principles; edit freely.
  principles: [
    {
      title: "Clarity before decoration.",
      body: "Every section should answer a question before it tries to impress. Visual interest follows structure, never the other way around.",
    },
    {
      title: "Motion with a job.",
      body: "Animation should explain hierarchy, confirm an action or smooth a transition. If it only exists to look busy, it gets cut.",
    },
    {
      title: "Ship it, then sharpen it.",
      body: "A live product teaches you more in a week than a perfect mockup does in a month. I build for real devices and real content.",
    },
  ],
  // SAMPLE — quick facts shown on the home and about pages.
  facts: [
    { value: "BCA", label: "Computer Applications" },
    { value: "4", label: "Core developers on OpenMouse" },
    { value: "IN", label: "Based in India, working worldwide" },
    { value: "2026", label: "Freelancing via Upwork & direct" },
  ],

  // ── Stack ─────────────────────────────────────────────────────────────────
  stack: [
    {
      name: "Next.js",
      role: "Framework",
      note: "App Router, server components, metadata and edge-ready routes.",
      glyph: "next",
    },
    {
      name: "Tailwind CSS",
      role: "Interface system",
      note: "Token-driven design systems, responsive layouts, zero drift.",
      glyph: "tailwind",
    },
    {
      name: "Supabase",
      role: "Backend",
      note: "Postgres, auth, row-level security and server-side actions.",
      glyph: "supabase",
    },
  ],

  // ── Services ──────────────────────────────────────────────────────────────
  services: [
    {
      id: "web-apps",
      title: "Web apps",
      summary:
        "Dashboards, client portals and internal tools built to be fast, secure and genuinely pleasant to use every day.",
      deliverables: [
        "Product architecture & data model",
        "Auth, roles and protected routes",
        "Supabase schema, RLS & API layer",
        "Polished, accessible interface",
        "Deployment on Vercel",
      ],
      timeline: "4–8 weeks",
      bestFor: "Founders and teams turning a workflow into a product.",
    },
    {
      id: "landing-pages",
      title: "Landing pages",
      summary:
        "Editorial, high-performance marketing sites that explain the product clearly and convert without shouting.",
      deliverables: [
        "Messaging & page structure",
        "Custom art direction and motion",
        "Next.js build with CMS-ready content",
        "SEO, Open Graph and analytics",
      ],
      timeline: "1–3 weeks",
      bestFor: "Launches, studios and products that need a sharper first impression.",
    },
    {
      id: "ui-design",
      title: "UI design",
      summary:
        "Interfaces and design systems for teams that need clarity before code — or a designer who understands how it will be built.",
      deliverables: [
        "UX flows & wireframes",
        "High-fidelity UI in Figma",
        "Component library and tokens",
        "Interaction notes & developer handoff",
      ],
      timeline: "1–3 weeks",
      bestFor: "Teams with a working product that looks older than it is.",
    },
  ],

  // ── Skills ────────────────────────────────────────────────────────────────
  skills: [
    {
      title: "Engineering",
      items: [
        "Next.js (App Router)",
        "React & TypeScript",
        "Tailwind CSS",
        "Supabase & PostgreSQL",
        "Server actions & REST APIs",
        "Three.js / React Three Fiber",
        "Vercel & Git workflows",
      ],
    },
    {
      title: "Design",
      items: [
        "UI & interaction design",
        "Design systems and tokens",
        "Wireframing & prototyping",
        "Typography & editorial layout",
        "Motion principles",
        "Accessibility (WCAG AA)",
      ],
    },
    {
      title: "Working style",
      items: [
        "Clear scopes & async updates",
        "Figma to production",
        "Performance budgets",
        "SEO fundamentals",
        "Documentation & handoff",
        "Long-term maintainability",
      ],
    },
  ],

  // ── Experience ────────────────────────────────────────────────────────────
  // SAMPLE — replace companies, dates and bullets with your real experience.
  experience: [
    {
      role: "Freelance Web Developer & Designer",
      company: "Independent — Upwork & direct clients",
      period: "2026 — Present",
      location: "Remote",
      summary:
        "Designing and building landing pages, web apps and interface systems for founders and small teams.",
      highlights: [
        "Lead projects end to end: scope, design, build and deploy",
        "Next.js, Tailwind CSS and Supabase as a pragmatic default stack",
        "Clear async communication with weekly, reviewable milestones",
      ],
      current: true,
    },
    {
      role: "Web Developer Intern",
      company: "Kaya Labs", // SAMPLE — startup name
      period: "2025 — 2026",
      location: "Remote / India",
      summary:
        "Built customer-facing pages and internal tools, working closely with design to turn flows into responsive, accessible interfaces.",
      highlights: [
        "Shipped reusable React components and Tailwind patterns",
        "Integrated Supabase-backed dashboards and form workflows",
        "Tightened page performance and responsive behaviour",
      ],
    },
    {
      role: "Web Design Intern",
      company: "Studio North", // SAMPLE — studio name
      period: "2024 — 2025",
      location: "India",
      summary:
        "Designed landing pages and component libraries, then prototyped interactions to test ideas before handoff.",
      highlights: [
        "Created responsive layouts and visual hierarchies in Figma",
        "Built interaction prototypes for stakeholder reviews",
        "Prepared developer-ready specs and assets",
      ],
    },
  ],

  // ── Education ─────────────────────────────────────────────────────────────
  education: {
    degree: "Bachelor of Computer Applications",
    field: "BCA — Computer Applications",
    institution: "Institute of Computer Applications", // SAMPLE — your college/university
    period: "Graduated 2025", // SAMPLE — replace with your graduation year
    summary:
      "A foundation in programming, databases, software engineering and web technologies — followed by a lot of building outside the syllabus.",
  },

  // ── Socials & contact ─────────────────────────────────────────────────────
  // SAMPLE — replace every handle and URL below with your real profiles.
  socials: [
    {
      key: "upwork",
      label: "Upwork",
      handle: "Available for freelance projects",
      href: "https://www.upwork.com/freelancers/your-profile",
    },
    {
      key: "github",
      label: "GitHub",
      handle: "github.com/your-handle",
      href: "https://github.com/your-handle",
    },
    {
      key: "linkedin",
      label: "LinkedIn",
      handle: "linkedin.com/in/your-handle",
      href: "https://www.linkedin.com/in/your-handle",
    },
  ],

  // Budget ranges shown in the contact form. Edit or reorder as you like.
  budgetOptions: [
    "Not sure yet",
    "Under $500",
    "$500 – $1,500",
    "$1,500 – $4,000",
    "$4,000+",
  ],
};

export const socialByKey = (key: SocialKey): SocialLink => {
  const found = siteConfig.socials.find((social) => social.key === key);
  if (!found) {
    throw new Error(`Missing social link for "${key}" in data/site.config.ts`);
  }
  return found;
};

/** First and remaining parts of the name, used for the editorial hero lockup. */
export const getNameParts = (fullName: string = siteConfig.name) => {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return { first: parts[0], rest: "" };
  return { first: parts[0], rest: parts.slice(1).join(" ") };
};

export const getInitials = (fullName: string = siteConfig.name) =>
  fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
