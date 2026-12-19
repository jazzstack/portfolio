import { ImageResponse } from "next/og";
import { getInitials, getNameParts, siteConfig, socialByKey } from "@/data/site.config";

export const alt = `${siteConfig.name} — ${siteConfig.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// next/og renders in an isolated Satori context that cannot read CSS custom
// properties, so the neutral dark-theme tokens are mirrored here once as
// literals (bg #0b0b0b, text #f9f9f7, text-soft #cecfce, text-muted #4c4c4e).
// No colour is invented: every value is one of those four, or an alpha mix.
const BG = "#0b0b0b";
const FG = "#f9f9f7";
const SOFT = "#cecfce";
const MUTED = "#8c8c8c";
const LINE = "rgba(249,249,247,0.08)";

/**
 * Build-time social card. Uses the font bundled with next/og and a CSS-only
 * echo of the hero's pointer instrument, so it needs no network or assets.
 */
export default function OpengraphImage() {
  const github = socialByKey("github");
  const { first, rest } = getNameParts();
  // Scale the display name down for long parts so the lockup always fits the
  // 660 px column and never collides with the pointer instrument on the right.
  const longestNamePart = Math.max(first.length, rest.length);
  const nameSize = Math.min(132, Math.round(660 / (longestNamePart * 0.62)));
  const nameTracking = Math.round(nameSize * -0.045);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: BG,
          backgroundImage:
            "radial-gradient(circle at 82% 38%, rgba(249,249,247,0.09) 0%, rgba(249,249,247,0.02) 34%, rgba(11,11,11,0) 62%)",
          color: FG,
          overflow: "hidden",
        }}
      >
        {/* Hairline grid */}
        <div style={{ position: "absolute", left: 72, top: 0, width: 1, height: 630, backgroundColor: LINE }} />
        <div style={{ position: "absolute", left: 0, top: 112, width: 1200, height: 1, backgroundColor: LINE }} />
        <div style={{ position: "absolute", left: 0, top: 552, width: 1200, height: 1, backgroundColor: LINE }} />

        {/* Top bar */}
        <div
          style={{
            position: "absolute",
            left: 112,
            top: 44,
            right: 72,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 999,
                border: "1px solid rgba(249,249,247,0.3)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 16,
                letterSpacing: -0.5,
              }}
            >
              {getInitials()}
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: 17, letterSpacing: -0.2 }}>{siteConfig.name}</span>
              <span style={{ fontSize: 10, letterSpacing: 2.4, color: SOFT, textTransform: "uppercase" }}>
                {siteConfig.role}
              </span>
            </div>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 18px",
              borderRadius: 999,
              border: "1px solid rgba(249,249,247,0.4)",
              backgroundColor: "rgba(249,249,247,0.08)",
              fontSize: 12,
              letterSpacing: 2,
              textTransform: "uppercase",
              color: FG,
            }}
          >
            <span style={{ width: 7, height: 7, borderRadius: 999, backgroundColor: FG }} />
            {siteConfig.availabilityShort}
          </div>
        </div>

        {/* Headline */}
        <div
          style={{
            position: "absolute",
            left: 112,
            top: 158,
            display: "flex",
            flexDirection: "column",
            width: 660,
          }}
        >
          <span style={{ fontSize: 20, letterSpacing: 4, color: SOFT, textTransform: "uppercase" }}>
            Portfolio — 2026
          </span>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: 22,
              fontSize: nameSize,
              lineHeight: 0.92,
              letterSpacing: nameTracking,
            }}
          >
            <span>{first}</span>
            <span style={{ color: SOFT }}>{rest}</span>
          </div>
          <span style={{ marginTop: 30, fontSize: 27, lineHeight: 1.35, color: SOFT, letterSpacing: -0.4, width: 560 }}>
            {siteConfig.tagline}
          </span>
        </div>

        {/* Bottom meta */}
        <div
          style={{
            position: "absolute",
            left: 112,
            right: 72,
            bottom: 34,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 14,
            letterSpacing: 2.2,
            color: MUTED,
            textTransform: "uppercase",
          }}
        >
          <span>
            {siteConfig.location} · Freelance worldwide
          </span>
          <span style={{ color: SOFT, textTransform: "none", letterSpacing: 0.4, fontSize: 15 }}>
            {siteConfig.email}
            {github ? `  ·  ${github.handle}` : ""}
          </span>
        </div>

        {/* Pointer instrument — CSS echo of the 3D hero */}
        <div
          style={{
            position: "absolute",
            left: 700,
            top: 78,
            width: 500,
            height: 500,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* Rail */}
          <div
            style={{
              position: "absolute",
              width: 466,
              height: 466,
              borderRadius: 999,
              border: "2px solid rgba(249,249,247,0.35)",
            }}
          />
          {/* Halo */}
          <div
            style={{
              position: "absolute",
              width: 330,
              height: 330,
              borderRadius: 999,
              backgroundColor: "rgba(249,249,247,0.08)",
            }}
          />
          {/* Obsidian arc — top */}
          <div
            style={{
              position: "absolute",
              top: 26,
              width: 214,
              height: 84,
              borderRadius: 999,
              backgroundImage: "linear-gradient(180deg, #4a4a49 0%, #1f1f1f 55%, #111111 100%)",
              border: "1px solid rgba(249,249,247,0.28)",
              transform: "rotate(-8deg)",
              boxShadow: "0 0 44px rgba(249,249,247,0.14)",
            }}
          />
          {/* Obsidian arc — left */}
          <div
            style={{
              position: "absolute",
              left: 6,
              top: 236,
              width: 78,
              height: 200,
              borderRadius: 999,
              backgroundImage: "linear-gradient(90deg, #111111 0%, #1f1f1f 50%, #454545 100%)",
              border: "1px solid rgba(249,249,247,0.22)",
              transform: "rotate(14deg)",
              boxShadow: "0 0 44px rgba(249,249,247,0.1)",
            }}
          />
          {/* Obsidian arc — right */}
          <div
            style={{
              position: "absolute",
              right: 2,
              top: 226,
              width: 82,
              height: 214,
              borderRadius: 999,
              backgroundImage: "linear-gradient(270deg, #111111 0%, #1f1f1f 46%, #5a5a5a 100%)",
              border: "1px solid rgba(249,249,247,0.4)",
              transform: "rotate(-16deg)",
              boxShadow: "0 0 54px rgba(249,249,247,0.16)",
            }}
          />
          {/* Chrome orbit rings */}
          <div
            style={{
              position: "absolute",
              width: 286,
              height: 286,
              borderRadius: 999,
              border: "1.5px solid rgba(249,249,247,0.55)",
              transform: "rotate(-24deg) scaleY(0.42)",
            }}
          />
          <div
            style={{
              position: "absolute",
              width: 250,
              height: 250,
              borderRadius: 999,
              border: "1.5px solid rgba(249,249,247,0.4)",
              transform: "rotate(38deg) scaleY(0.36)",
            }}
          />
          {/* Smoked-glass orb */}
          <div
            style={{
              position: "absolute",
              width: 168,
              height: 168,
              borderRadius: 999,
              backgroundImage:
                "radial-gradient(circle at 34% 28%, #f9f9f7 0%, #cecfce 30%, #6c6c6b 64%, #232323 100%)",
              border: "1px solid rgba(249,249,247,0.5)",
              boxShadow: "0 0 70px rgba(249,249,247,0.24)",
            }}
          />
          {/* Orb highlight */}
          <div
            style={{
              position: "absolute",
              left: 238,
              top: 240,
              width: 30,
              height: 16,
              borderRadius: 999,
              backgroundColor: "rgba(249,249,247,0.85)",
              transform: "rotate(-30deg)",
            }}
          />
          {/* Cursor arrow at the rail */}
          <div
            style={{
              position: "absolute",
              left: 168,
              top: 432,
              width: 0,
              height: 0,
              borderLeft: "17px solid transparent",
              borderRight: "17px solid transparent",
              borderTop: "46px solid #f9f9f7",
              transform: "rotate(148deg)",
            }}
          />
        </div>
      </div>
    ),
    { ...size },
  );
}
