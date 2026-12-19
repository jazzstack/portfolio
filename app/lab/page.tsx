import type { Metadata } from "next";
import Link from "next/link";
import { DotMatrix } from "@/components/lab/DotMatrix";
import { FieldExperiment } from "@/components/lab/FieldExperiment";
import { KineticType } from "@/components/lab/KineticType";
import { ArrowUpRight } from "@/components/ui/Icons";

export const metadata: Metadata = {
  title: "Lab",
  description:
    "Small studies in motion, type and WebGL — interactive experiments by a web developer and designer who likes to take interfaces apart.",
  alternates: { canonical: "/lab" },
  openGraph: {
    title: "Lab — Experiments in motion & light",
    description: "Three interactive experiments in WebGL, kinetic type and canvas — built to be played with.",
    url: "/lab",
  },
};

export default function LabPage() {
  return (
    <main id="main">
      <header className="page-hero" data-scene="lab">
        <div className="container-x rail-safe">
          <p className="label label-muted mb-7">Lab — Experiments in motion &amp; light</p>
          <h1 className="page-title">
            Small studies in <em>motion.</em>
          </h1>
          <p className="page-lead">
            Three self-contained experiments that take an idea apart: a wave field, a block of type that reacts to
            scrolling, and a dot grid that parts around your cursor. Move something.
          </p>
          <div className="mt-8 flex flex-wrap gap-2">
            <span className="tag">01 — Field</span>
            <span className="tag">02 — Kinetic Type</span>
            <span className="tag">03 — Dot Matrix</span>
          </div>
        </div>
      </header>

      <section className="section-tight" data-scene="retreat" aria-label="Experiments">
        <div className="container-x">
          <div className="lab-grid">
            <FieldExperiment />
            <KineticType />
            <DotMatrix />
          </div>

          <div
            className="mt-10 flex flex-wrap items-center justify-between gap-6 border-t pt-8"
            style={{ borderColor: "var(--line)" }}
          >
            <p style={{ color: "var(--text-2)", maxWidth: "62ch", fontSize: "0.9375rem", lineHeight: 1.5 }}>
              Heavy 3D lives only here. The Field experiment mounts when it scrolls into view and pauses the site&rsquo;s
              background canvas while it is on screen; reduced-motion visitors get calm resting states instead of
              animation.
            </p>
            <Link href="/contact" className="arrow-link">
              Want something like this on your site?
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
