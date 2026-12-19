import type { Metadata } from "next";
import { ContactForm } from "@/components/contact/ContactForm";
import { ArrowUpRight } from "@/components/ui/Icons";
import { siteConfig } from "@/data/site.config";

export const metadata: Metadata = {
  title: "Contact",
  description: `Start a project with ${siteConfig.name} — web apps, landing pages and UI design. ${siteConfig.responseTime}.`,
  alternates: { canonical: "/contact" },
  openGraph: {
    title: `Contact — ${siteConfig.name}`,
    description: siteConfig.ctaBody,
    url: "/contact",
  },
};

export default function ContactPage() {
  return (
    <main id="main">
      <header className="page-hero" data-scene="contact-page">
        <div className="container-x rail-safe">
          <p className="label label-muted mb-7">
            Contact — <span aria-hidden="true">●</span> {siteConfig.availability}
          </p>
          <h1 className="page-title">
            Tell me what you&apos;re <em>building.</em>
          </h1>
          <p className="page-lead">{siteConfig.ctaBody}</p>
        </div>
      </header>

      <section className="section-tight" data-scene="retreat" aria-label="Contact form and details">
        <div className="container-x contact-grid">
          <div>
            <p className="label label-muted mb-6">(01) — Project enquiry</p>
            <ContactForm />
          </div>

          <aside className="contact-side">
            <div className="contact-detail">
              <span className="label label-muted">Prefer email?</span>
              <a href={`mailto:${siteConfig.email}`} data-cursor="link">
                {siteConfig.email}
              </a>
              <p style={{ color: "var(--text-2)", fontSize: "0.9375rem", lineHeight: 1.5 }}>
                {siteConfig.responseTime}
              </p>
            </div>

            <div className="contact-detail">
              <span className="label label-muted">Currently</span>
              <p className="font-display" style={{ fontSize: "clamp(1.5rem, 2.2vw, 2rem)", lineHeight: 1.05 }}>
                {siteConfig.availability}
              </p>
              <p style={{ color: "var(--text-2)", fontSize: "0.9375rem", lineHeight: 1.5 }}>
                Based in {siteConfig.location}, working with founders and teams worldwide.
              </p>
            </div>

            <div>
              <span className="label label-muted">Elsewhere</span>
              <ul className="social-list mt-4">
                {siteConfig.socials.map((social) => (
                  <li key={social.key}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-row"
                      data-cursor="link"
                    >
                      <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <span className="text-base font-medium">{social.label}</span>
                        <span className="label label-muted">{social.handle}</span>
                      </span>
                      <ArrowUpRight size={16} />
                    </a>
                  </li>
                ))}
                <li>
                  <a
                    href={siteConfig.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-row"
                    data-cursor="link"
                  >
                    <span className="text-base font-medium">Résumé (PDF)</span>
                    <ArrowUpRight size={16} />
                  </a>
                </li>
              </ul>
            </div>

            <p style={{ color: "var(--text-3)", fontSize: "0.9375rem", lineHeight: 1.5 }}>
              Not sure which service fits? Pick &ldquo;Something else&rdquo; and describe the problem — I&rsquo;ll tell
              you honestly whether I&rsquo;m the right person for it.
            </p>
          </aside>
        </div>
      </section>
    </main>
  );
}
