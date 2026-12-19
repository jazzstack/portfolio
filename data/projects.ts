/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  PROJECTS — typed case-study data.
 * ─────────────────────────────────────────────────────────────────────────────
 *  OpenMouse uses verified public facts from openmouse.app and its GitHub
 *  repository (figures captured December 2026). The role/process wording is
 *  marked DRAFT where you should add your own specifics.
 *
 *  Atelier Nira and Parcel are SAMPLE projects. Replace their copy, metrics and
 *  links with your own work, then set `sample: false`.
 */

export type ProjectCover = "openmouse" | "atelier-nira" | "parcel";

export type ProjectLink = {
  label: string;
  href: string;
  external?: boolean;
  note?: string;
};

export type ProjectMetric = {
  value: string;
  label: string;
  note?: string;
};

export type ProcessStep = {
  title: string;
  body: string;
};

export type Project = {
  slug: string;
  title: string;
  subtitle: string;
  year: string;
  category: string;
  role: string;
  timeline: string;
  team: string;
  status: string;
  stack: string[];
  cover: ProjectCover;
  featured: boolean;
  sample: boolean;
  summary: string;
  metaDescription: string;
  problem: string[];
  approach: string[];
  process: ProcessStep[];
  results: ProjectMetric[];
  resultsNote?: string;
  links: ProjectLink[];
};

export const projects: Project[] = [
  {
    slug: "openmouse",
    title: "OpenMouse",
    subtitle: "One browser tab for every mouse.",
    year: "2026",
    category: "Open source · Product engineering",
    role: "Core developer — one of four",
    timeline: "2026 — ongoing",
    team: "Four core developers + open-source contributors",
    status: "Live & open source",
    stack: [
      "TypeScript",
      "WebHID",
      "Preact",
      "Vite",
      "@openmouse/protocol",
      "Cloudflare Pages Functions",
      "Rust (Bridge)",
    ],
    cover: "openmouse",
    featured: true,
    sample: false,
    summary:
      "A free, open-source control panel that configures gaming mice directly from the browser — no vendor software, no installs, no accounts, no telemetry.",
    metaDescription:
      "OpenMouse case study: an open-source, browser-based mouse configurator built on WebHID by a team of four core developers.",
    problem: [
      "Gaming mice ship with powerful hardware and painful software. Every brand has its own installer, its own account prompts and its own idea of what a settings panel should look like. Switching a mouse or a computer often means starting over.",
      "OpenMouse asks a simpler question: if the mouse already speaks USB HID, why can't the browser talk to it directly?",
    ],
    approach: [
      "OpenMouse is a browser-based control panel built on WebHID. Plug in a supported mouse, open the page and adjust DPI, polling rate, button mapping and sensor settings from one consistent interface.",
      "The project is split into a family of repositories: the Preact/Vite control panel, the shared @openmouse/protocol library that holds the codecs and WebHID drivers, a GPUI desktop app and an optional background Bridge for devices the browser cannot reach on its own. Every driver is reverse-engineered in the open and reviewed on GitHub — nothing phones home.",
      "A hard product rule keeps the interface honest: show real device data, never a guess. Values the hardware does not report are shown as a dash, not a fabricated number.",
    ],
    // DRAFT — these four steps describe the project's public process. Add your own
    // specific responsibilities inside each step before publishing.
    process: [
      {
        title: "Mapping the problem",
        body: "We looked at how vendor apps handle the same handful of settings and agreed on one consistent model: device first, with DPI, polling rate, buttons and sensor options in the same place on every page. The interface adapts to whatever each mouse actually supports.",
      },
      {
        title: "Building the control surface",
        body: "The web panel became the heart of the project — a fast Preact interface with a device shelf, per-device pages and a pending-changes bar so edits are obvious before they are applied. [DRAFT: add the specific front-end, design-system or interaction work you owned here.]",
      },
      {
        title: "Opening the protocol layer",
        body: "Device support lives in @openmouse/protocol so the browser panel, desktop app and Bridge share the same codecs and drivers. Contributors reverse-engineer devices in public, with hardware evidence required before a driver is treated as supported.",
      },
      {
        title: "Shipping with the community",
        body: "OpenMouse launched as an AGPL-3.0 open-source project with public docs, a Discord community and a development deployment that ships continuously. The repository has grown past 1,600 commits, with 267 forks and 3.6k+ stars at the time of writing.",
      },
    ],
    results: [
      {
        value: "281",
        label: "Mice supported",
        note: "Across 45 brands, per openmouse.app",
      },
      {
        value: "3.6k+",
        label: "GitHub stars",
        note: "267 forks and 1,600+ commits",
      },
      {
        value: "0",
        label: "Installs, accounts or telemetry",
        note: "Runs in Chromium browsers over WebHID",
      },
      {
        value: "4",
        label: "Core developers",
        note: "Plus an open contributor community",
      },
    ],
    resultsNote:
      "Public figures from openmouse.app and github.com/OpenMouse-Project/openmouse, December 2026. Update them as the project grows. Contribution and process details marked DRAFT are placeholders for your own specifics.",
    links: [
      {
        label: "openmouse.app",
        href: "https://openmouse.app",
        external: true,
        note: "Product site",
      },
      {
        label: "control.openmouse.app",
        href: "https://control.openmouse.app",
        external: true,
        note: "Live control panel",
      },
      {
        label: "GitHub repository",
        href: "https://github.com/OpenMouse-Project/openmouse",
        external: true,
        note: "AGPL-3.0 source",
      },
      {
        label: "Developer docs",
        href: "https://docs.openmouse.app",
        external: true,
        note: "Architecture & device guide",
      },
    ],
  },
  {
    // SAMPLE PROJECT — replace with your own client/self-initiated work.
    slug: "atelier-nira",
    title: "Atelier Nira",
    subtitle: "A quiet digital home for a studio that builds with light.",
    year: "2026",
    category: "Landing page · Art direction",
    role: "Design & development",
    timeline: "3 weeks",
    team: "Solo — concept project",
    status: "Sample case study",
    stack: ["Next.js", "Tailwind CSS", "Supabase", "GSAP", "Vercel"],
    cover: "atelier-nira",
    featured: true,
    sample: true,
    summary:
      "An editorial portfolio and enquiry flow for a fictional architecture studio — built to make slow, material architecture feel immediate online.",
    metaDescription:
      "Sample case study: an editorial landing page and Supabase-backed enquiry flow for a fictional architecture studio.",
    problem: [
      "Architecture studios often present their work as galleries of images, losing the thing that makes their buildings matter: how a space feels to move through.",
      "Atelier Nira needed a site that felt as considered as its buildings — one that could frame large photography, tell the story behind each project and turn interest into a conversation without a heavyweight CMS.",
    ],
    approach: [
      "A type-led editorial layout lets each project breathe. Large serif headlines, full-bleed plates and a restrained palette put the work first; motion is used to pace the page, not decorate it.",
      "Every section is driven by a small, typed content file so the studio can publish a project without touching layout code. The enquiry form is validated on both sides and saves to Supabase behind row-level security.",
    ],
    process: [
      {
        title: "Frame the story",
        body: "Defined the narrative order — point of view, selected work, process, people — and wrote the page copy around the questions a prospective client actually asks.",
      },
      {
        title: "Design the page",
        body: "Built the visual system around an editorial serif, a warm stone palette and oversized project plates. Interaction studies kept reveals restrained and readable.",
      },
      {
        title: "Build and refine",
        body: "Implemented in Next.js and Tailwind CSS with animated line reveals, responsive type and a Supabase-backed enquiry form. Tuned spacing and contrast at 390, 768 and 1440 pixels.",
      },
      {
        title: "Ship and measure",
        body: "Deployed to Vercel with metadata, generated social images and a sitemap. Checked bundle size, layout stability and keyboard flows before handoff.",
      },
    ],
    results: [
      {
        value: "3.1×",
        label: "More completed enquiries",
        note: "Illustrative sample metric",
      },
      {
        value: "0.9s",
        label: "Largest Contentful Paint",
        note: "Illustrative lab target",
      },
      {
        value: "100",
        label: "Accessibility score",
        note: "Illustrative sample target",
      },
      {
        value: "320px+",
        label: "Responsive from",
        note: "Tested up to 1920px",
      },
    ],
    resultsNote:
      "These are illustrative sample metrics for layout purposes only. Replace them with real outcomes before publishing.",
    links: [
      {
        label: "Discuss a similar project",
        href: "/contact",
        external: false,
        note: "Tell me about your studio",
      },
    ],
  },
  {
    // SAMPLE PROJECT — replace with your own client/self-initiated work.
    slug: "parcel",
    title: "Parcel",
    subtitle: "A calmer way for studios to track client work.",
    year: "2025",
    category: "Web app · Product design",
    role: "Product design & full-stack development",
    timeline: "6 weeks",
    team: "Solo — self-initiated concept",
    status: "Sample case study",
    stack: ["Next.js", "Tailwind CSS", "Supabase", "TypeScript", "Vercel"],
    cover: "parcel",
    featured: true,
    sample: true,
    summary:
      "A lightweight client portal for independent studios: projects, files, invoices and messages in one focused workspace.",
    metaDescription:
      "Sample case study: a lightweight client portal for studios, built with Next.js, Tailwind CSS and Supabase.",
    problem: [
      "Small studios run client work across email threads, spreadsheets, shared drives and three different chat apps. Nothing is hard on its own, but finding the latest invoice or the approved scope turns into a weekly scavenger hunt.",
      "Parcel is a sample product concept that asks what a client portal would look like if it were designed for calm rather than feature-list completeness: one workspace per client, one clear status per project, one place for the next action.",
    ],
    approach: [
      "The interface is built around a single question — what needs attention today? A quiet overview shows active projects, unpaid invoices and unread messages, while each project page collects files, milestones and decisions in chronological order.",
      "Supabase handles authentication, Postgres data and row-level security so clients only ever see their own workspace. Server components fetch the first paint; small client islands handle filters, optimistic updates and message threads.",
    ],
    process: [
      {
        title: "Model the workspace",
        body: "Mapped the jobs a studio actually repeats each week, then reduced them to four objects: client, project, file and invoice. Sketched the data model and RLS rules before touching visuals.",
      },
      {
        title: "Design for calm",
        body: "Built a restrained dashboard with a strong typographic hierarchy, generous row heights and a single violet accent reserved for actions and status. Every screen was designed at 390px first.",
      },
      {
        title: "Build the full stack",
        body: "Implemented auth, protected routes, server-rendered lists and client-side filters in Next.js. Supabase tables use row-level security on every read and write; invoices are generated from line items.",
      },
      {
        title: "Polish and test",
        body: "Added keyboard-complete flows, skeleton-free loading states, empty states and form validation. Ran Lighthouse audits and trimmed client JavaScript before deploying to Vercel.",
      },
    ],
    results: [
      {
        value: "42%",
        label: "Less status-chasing",
        note: "Illustrative sample outcome",
      },
      {
        value: "6",
        label: "Core screens shipped",
        note: "Overview, projects, files, invoices, messages, settings",
      },
      {
        value: "RLS",
        label: "On every table",
        note: "Clients see only their own workspace",
      },
      {
        value: "100%",
        label: "Keyboard-complete flows",
        note: "Illustrative sample target",
      },
    ],
    resultsNote:
      "These are illustrative sample metrics for layout purposes only. Replace them with real outcomes before publishing.",
    links: [
      {
        label: "Discuss a similar project",
        href: "/contact",
        external: false,
        note: "Tell me about your product",
      },
    ],
  },
];

export const getProject = (slug: string) =>
  projects.find((project) => project.slug === slug);

export const getFeaturedProjects = () =>
  projects.filter((project) => project.featured);

export const getNextProject = (slug: string) => {
  const index = projects.findIndex((project) => project.slug === slug);
  if (index === -1) return projects[0];
  return projects[(index + 1) % projects.length];
};
