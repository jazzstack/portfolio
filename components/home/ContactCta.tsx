import Link from "next/link";
import { ArrowUpRight } from "@/components/ui/Icons";
import { Magnetic } from "@/components/ui/Magnetic";
import { Reveal } from "@/components/ui/Reveal";
import { siteConfig } from "@/data/site.config";

export function ContactCta() {
  return (
    <section id="contact" className="section" data-scene="contact" aria-labelledby="contact-title">
      <div className="container-x">
        <div className="cta-band">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="label">
              <span className="index">(05)</span> — Next project
            </span>
            <span className="tag">
              <span className="availability-dot" aria-hidden="true" />
              {siteConfig.availabilityShort}
            </span>
          </div>

          <Reveal as="h2" id="contact-title" className="cta-title mt-8" block>
            {siteConfig.ctaTitle} <em>{siteConfig.ctaAccent}</em>
          </Reveal>

          <div className="cta-foot">
            <p className="cta-copy">{siteConfig.ctaBody}</p>
            <div className="flex flex-wrap items-center gap-3">
              <Magnetic strength={9}>
                <Link href="/contact" className="btn btn-primary" data-cursor="link">
                  Start a project
                  <ArrowUpRight size={15} />
                </Link>
              </Magnetic>
              <Magnetic strength={7}>
                <a href={`mailto:${siteConfig.email}`} className="btn btn-ghost" data-cursor="link">
                  {siteConfig.email}
                </a>
              </Magnetic>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
