import Link from "next/link";
import { ArrowUpRight } from "@/components/ui/Icons";

export default function NotFound() {
  return (
    <main id="main" className="not-found" data-scene="not-found">
      <div className="container-x rail-safe">
        <p className="label label-muted">Error 404 — Off the grid</p>
        <div className="not-found-code" aria-hidden="true">
          404
        </div>
        <h1 className="display-m text-balance" style={{ maxWidth: "16ch" }}>
          This page slipped <em className="serif-em">through the gaps.</em>
        </h1>
        <p className="lead mt-6" style={{ maxWidth: "44ch" }}>
          The address may have changed, or the page was never here. The good stuff is one click away.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-primary">
            Back to home
            <ArrowUpRight size={15} />
          </Link>
          <Link href="/#work" className="btn btn-ghost">
            See selected work
          </Link>
        </div>
      </div>
    </main>
  );
}
