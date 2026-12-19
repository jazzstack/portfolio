import Link from "next/link";
import { ArrowUpRight } from "@/components/ui/Icons";
import { getNameParts, siteConfig } from "@/data/site.config";

export function Footer() {
  const { first, rest } = getNameParts();

  return (
    <footer className="site-footer">
      <div className="container-x">
        <div className="footer-grid">
          <div>
            <p className="label label-muted" style={{ marginBottom: "1rem" }}>
              Next step
            </p>
            <p className="footer-title">
              Have something in mind? <em className="serif-em">Let&apos;s talk.</em>
            </p>
            <div style={{ marginTop: "1.75rem" }}>
              <a href={`mailto:${siteConfig.email}`} className="btn btn-ghost btn-sm">
                {siteConfig.email}
                <ArrowUpRight size={14} />
              </a>
            </div>
          </div>

          <nav aria-label="Footer">
            <p className="label footer-heading">Explore</p>
            <ul>
              <li>
                <Link href="/" className="footer-link">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/#work" className="footer-link">
                  Selected work
                </Link>
              </li>
              <li>
                <Link href="/about" className="footer-link">
                  About
                </Link>
              </li>
              <li>
                <Link href="/lab" className="footer-link">
                  Lab
                </Link>
              </li>
              <li>
                <Link href="/contact" className="footer-link">
                  Contact
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <p className="label footer-heading">Elsewhere</p>
            <ul>
              {siteConfig.socials.map((social) => (
                <li key={social.key}>
                  <a
                    href={social.href}
                    className="footer-link"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {social.label}
                    <ArrowUpRight size={12} />
                  </a>
                </li>
              ))}
              <li>
                <a href={siteConfig.resumeUrl} className="footer-link" target="_blank" rel="noopener noreferrer">
                  Résumé (PDF)
                  <ArrowUpRight size={12} />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom label">
          <span>
            © {first} {rest}. All rights reserved.
          </span>
          <span>
            {siteConfig.location} · Built with Next.js, Three.js &amp; care
          </span>
          <a href="#top" className="footer-link" style={{ fontSize: "inherit", lineHeight: 1, letterSpacing: "inherit" }}>
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
