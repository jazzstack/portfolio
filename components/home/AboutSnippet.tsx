import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { ArrowRight, StackGlyph } from "@/components/ui/Icons";
import { Magnetic } from "@/components/ui/Magnetic";
import { siteConfig } from "@/data/site.config";

export function AboutSnippet() {
  return (
    <section id="about" className="section" data-scene="about" aria-labelledby="about-title">
      <div className="container-x">
        <div className="section-head">
          <span className="label">
            <span className="index">(03)</span> — About &amp; stack
          </span>
        </div>

        <div className="about-lead-grid rail-safe">
          <div>
            <Reveal as="h2" id="about-title" className="display-m text-balance" stagger={0.04}>
              A designer&apos;s eye. *An engineer&apos;s hands.*
            </Reveal>

            <Reveal as="p" className="lead mt-6">
              {siteConfig.aboutLead}
            </Reveal>
          </div>
        </div>

        <div className="rail-safe">
          <div className="facts-grid" style={{ maxWidth: "40rem" }}>
            {siteConfig.facts.map((fact) => (
              <div className="fact" key={fact.label}>
                <div className="fact-value">{fact.value}</div>
                <div className="fact-label">{fact.label}</div>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <Magnetic strength={5}>
              <Link href="/about" className="arrow-link">
                More about how I work
                <ArrowRight size={15} />
              </Link>
            </Magnetic>
          </div>
        </div>

        <div className="stack-block">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <p className="label label-muted">The stack I reach for</p>
            <p className="rail-safe" style={{ color: "var(--text-3)", fontSize: "0.9375rem", lineHeight: 1.5 }}>
              Full toolkit — TypeScript, GSAP, Three.js, Figma and the rest — on the{" "}
              <Link
                href="/about"
                style={{
                  color: "var(--text)",
                  textDecorationLine: "underline",
                  textUnderlineOffset: "3px",
                  textDecorationColor: "var(--text-3)",
                }}
              >
                about page
              </Link>
              .
            </p>
          </div>

          <ul className="stack-cards">
            {siteConfig.stack.map((item, index) => (
              <li className="stack-card" key={item.name}>
                <div className="stack-card-top">
                  <span className="stack-glyph" aria-hidden="true">
                    <StackGlyph glyph={item.glyph} />
                  </span>
                  <span className="label label-muted" style={{ textAlign: "right" }}>
                    0{index + 1} · {item.role}
                  </span>
                </div>
                <div>
                  <h3 className="stack-name">{item.name}</h3>
                  <p className="stack-note">{item.note}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
