import { Reveal } from "@/components/ui/Reveal";
import { siteConfig } from "@/data/site.config";

export function Manifesto() {
  return (
    <section id="manifesto" className="section" data-scene="manifesto" aria-labelledby="manifesto-title">
      <div className="container-x">
        <div className="section-head">
          <span className="label">
            <span className="index">(01)</span> — Point of view
          </span>
        </div>

        <div>
          <Reveal as="h2" id="manifesto-title" className="manifesto-quote" stagger={0.035}>
            {siteConfig.manifesto}
          </Reveal>

          <div className="manifesto-foot">
            <p className="lead" style={{ color: "var(--text)", maxWidth: "24ch" }}>
              {siteConfig.manifestoNote}
            </p>
            <p className="label label-muted">
              Based in {siteConfig.location} · Working worldwide
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
