import { Reveal } from "@/components/ui/Reveal";
import { siteConfig } from "@/data/site.config";

export function Services() {
  return (
    <section id="services" className="section" data-scene="services" aria-labelledby="services-title">
      <div className="container-x">
        <div className="section-head">
          <span className="label">
            <span className="index">(04)</span> — Services
          </span>
        </div>

        <div className="rail-safe mb-10 md:mb-16">
          <Reveal as="h2" id="services-title" className="display-l" stagger={0.045}>
            How I can *help.*
          </Reveal>
          <p className="label label-muted mt-6">Clear scope · Weekly progress · No surprises</p>
        </div>

        <div>
          {siteConfig.services.map((service, index) => (
            <article className="service-row rail-safe" key={service.id}>
              <div>
                <div className="service-head">
                  <span className="service-index label" aria-hidden="true">
                    0{index + 1}
                  </span>
                  <h3 className="service-title">{service.title}</h3>
                </div>
                <div className="service-meta label">
                  <span>{service.timeline}</span>
                  <span aria-hidden="true">·</span>
                  <span style={{ maxWidth: "36ch", lineHeight: 1.6 }}>{service.bestFor}</span>
                </div>
              </div>
              <div>
                <p className="service-copy">{service.summary}</p>
                <ul className="service-deliverables">
                  {service.deliverables.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
