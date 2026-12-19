/**
 * Static fallback for reduced-motion, Save-Data and no-WebGL environments.
 * The image is a still render of the same procedural instrument used in the
 * live scene, so the site keeps its identity without running WebGL.
 */
export function StaticArtwork() {
  return (
    <div className="static-art" aria-hidden="true">
      <span className="static-art-glow" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/pointer-static.png"
        alt=""
        width={1200}
        height={1200}
        loading="eager"
        decoding="async"
        draggable={false}
      />
    </div>
  );
}
