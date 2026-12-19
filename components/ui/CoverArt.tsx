import type { ProjectCover } from "@/data/projects";

const MONO = "var(--type-mono)";
const DISPLAY = "var(--type-display)";

/**
 * Code-drawn project covers. Nothing here is a screenshot or stock image —
 * each piece is composed from SVG primitives using only the neutral design
 * tokens (on-surface ink, surface paper, lines and opacities), so every cover
 * is monochrome and follows the active theme. Scales from a 4:3 work card to
 * a 16:9 case-study plate.
 */
export function CoverArt({ variant }: { variant: ProjectCover }) {
  if (variant === "openmouse") return <OpenMouseCover />;
  if (variant === "atelier-nira") return <AtelierCover />;
  return <ParcelCover />;
}

function OpenMouseCover() {
  const devices = [
    { name: "Viper V3 Pro", active: true },
    { name: "Superlight 2", active: false },
    { name: "Model O 2", active: false },
    { name: "Basilisk V3", active: false },
  ];

  return (
    <div className="cover-art" aria-hidden="true">
      <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" role="presentation">
        <circle cx="668" cy="82" r="178" fill="var(--on-surface)" opacity="0.06" />
        <circle cx="96" cy="530" r="160" fill="var(--on-surface)" opacity="0.04" />
        <circle cx="728" cy="470" r="4" fill="var(--on-surface)" opacity="0.7" />
        <circle cx="88" cy="128" r="2.5" fill="var(--on-surface-3)" opacity="0.7" />

        {/* App window — inverted ink panel */}
        <rect
          x="112"
          y="92"
          width="576"
          height="416"
          rx="26"
          fill="var(--on-surface)"
          stroke="var(--surface)"
          strokeOpacity="0.14"
          strokeWidth="1.5"
        />
        <circle cx="144" cy="124" r="4.5" fill="var(--surface)" />
        <circle cx="162" cy="124" r="4.5" fill="var(--surface)" fillOpacity="0.42" />
        <circle cx="180" cy="124" r="4.5" fill="var(--surface)" fillOpacity="0.22" />
        <text x="400" y="128" textAnchor="middle" fill="var(--surface)" fillOpacity="0.55" fontSize="10" letterSpacing="1.6" fontFamily={MONO}>
          control.openmouse.app
        </text>
        <circle cx="660" cy="124" r="4" fill="var(--surface)" />
        <line x1="112" y1="148" x2="688" y2="148" stroke="var(--surface)" strokeOpacity="0.12" />
        <line x1="262" y1="148" x2="262" y2="508" stroke="var(--surface)" strokeOpacity="0.1" />

        {/* Device shelf */}
        <text x="140" y="180" fill="var(--surface)" fillOpacity="0.48" fontSize="9" letterSpacing="1.8" fontFamily={MONO}>
          DEVICES
        </text>
        {devices.map((device, index) => {
          const y = 198 + index * 40;
          return (
            <g key={device.name}>
              <rect
                x="132"
                y={y}
                width="114"
                height="32"
                rx="10"
                fill={device.active ? "var(--surface)" : "transparent"}
                fillOpacity={device.active ? 0.1 : 1}
                stroke={device.active ? "var(--surface)" : "transparent"}
                strokeOpacity="0.45"
              />
              <ellipse
                cx="152"
                cy={y + 16}
                rx="5"
                ry="8"
                fill="none"
                stroke="var(--surface)"
                strokeOpacity={device.active ? 0.9 : 0.38}
                strokeWidth="1.4"
              />
              <text
                x="168"
                y={y + 19.5}
                fill="var(--surface)"
                fillOpacity={device.active ? 0.95 : 0.52}
                fontSize="10.5"
                fontFamily={MONO}
              >
                {device.name}
              </text>
            </g>
          );
        })}
        <circle cx="144" cy="470" r="3.5" fill="var(--surface)" />
        <text x="154" y="473.5" fill="var(--surface)" fillOpacity="0.55" fontSize="8.5" letterSpacing="1.3" fontFamily={MONO}>
          CONNECTED · WEBHID
        </text>

        {/* Mouse illustration */}
        <ellipse cx="430" cy="438" rx="98" ry="14" fill="var(--surface)" fillOpacity="0.06" />
        <rect
          x="356"
          y="160"
          width="148"
          height="278"
          rx="74"
          fill="var(--surface)"
          fillOpacity="0.08"
          stroke="var(--surface)"
          strokeOpacity="0.48"
          strokeWidth="2"
        />
        <path d="M356 232 H504" stroke="var(--surface)" strokeOpacity="0.38" strokeWidth="1.6" />
        <path d="M430 160 V232" stroke="var(--surface)" strokeOpacity="0.38" strokeWidth="1.6" />
        <rect x="416" y="186" width="28" height="64" rx="14" fill="var(--surface)" stroke="var(--surface)" strokeWidth="1.5" />
        <path d="M422 198 H438 M422 206 H438 M422 214 H438" stroke="var(--on-surface)" strokeWidth="1.6" strokeLinecap="round" />
        <path
          d="M373 196 C364 216 362 250 363 286"
          stroke="var(--surface)"
          strokeOpacity="0.22"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M478 388 C484 372 484 352 481 336"
          stroke="var(--surface)"
          strokeOpacity="0.12"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
        <path d="M377 406 H483" stroke="var(--surface)" strokeOpacity="0.28" strokeWidth="1.6" strokeLinecap="round" />
        <rect x="366" y="452" width="128" height="30" rx="15" fill="var(--surface)" fillOpacity="0.08" stroke="var(--surface)" strokeOpacity="0.18" />
        <text x="430" y="471" textAnchor="middle" fill="var(--surface)" fillOpacity="0.85" fontSize="9" letterSpacing="1.8" fontFamily={MONO}>
          281 MICE · 45 BRANDS
        </text>

        {/* Controls */}
        <text x="530" y="180" fill="var(--surface)" fillOpacity="0.48" fontSize="9" letterSpacing="1.8" fontFamily={MONO}>
          PERFORMANCE
        </text>

        <text x="530" y="210" fill="var(--surface)" fillOpacity="0.5" fontSize="8.5" letterSpacing="1.2" fontFamily={MONO}>DPI</text>
        <text x="672" y="210" textAnchor="end" fill="var(--surface)" fontSize="9.5" fontFamily={MONO}>1600</text>
        <rect x="530" y="222" width="142" height="4" rx="2" fill="var(--surface)" fillOpacity="0.2" />
        <rect x="530" y="222" width="88" height="4" rx="2" fill="var(--surface)" />
        <circle cx="618" cy="224" r="6.5" fill="var(--surface)" stroke="var(--on-surface)" strokeWidth="2.5" />

        <text x="530" y="262" fill="var(--surface)" fillOpacity="0.5" fontSize="8.5" letterSpacing="1.2" fontFamily={MONO}>POLLING RATE</text>
        <text x="672" y="262" textAnchor="end" fill="var(--surface)" fontSize="9.5" fontFamily={MONO}>8000 Hz</text>
        <rect x="530" y="274" width="142" height="4" rx="2" fill="var(--surface)" fillOpacity="0.2" />
        <rect x="530" y="274" width="122" height="4" rx="2" fill="var(--surface)" />
        <circle cx="652" cy="276" r="6.5" fill="var(--surface)" stroke="var(--on-surface)" strokeWidth="2.5" />

        <text x="530" y="314" fill="var(--surface)" fillOpacity="0.5" fontSize="8.5" letterSpacing="1.2" fontFamily={MONO}>DEBOUNCE</text>
        <text x="672" y="314" textAnchor="end" fill="var(--surface)" fontSize="9.5" fontFamily={MONO}>2 ms</text>
        <rect x="530" y="326" width="142" height="4" rx="2" fill="var(--surface)" fillOpacity="0.2" />
        <rect x="530" y="326" width="52" height="4" rx="2" fill="var(--surface)" />
        <circle cx="582" cy="328" r="6.5" fill="var(--surface)" stroke="var(--on-surface)" strokeWidth="2.5" />

        <rect x="530" y="366" width="42" height="24" rx="12" fill="var(--surface)" />
        <circle cx="560" cy="378" r="8" fill="var(--on-surface)" />
        <text x="584" y="382" fill="var(--surface)" fillOpacity="0.85" fontSize="9" letterSpacing="1.2" fontFamily={MONO}>RAW INPUT</text>

        <rect x="530" y="404" width="42" height="24" rx="12" fill="var(--surface)" fillOpacity="0.2" />
        <circle cx="542" cy="416" r="8" fill="var(--surface)" fillOpacity="0.55" />
        <text x="584" y="420" fill="var(--surface)" fillOpacity="0.5" fontSize="9" letterSpacing="1.2" fontFamily={MONO}>NO TELEMETRY</text>

        <rect x="530" y="446" width="142" height="34" rx="10" fill="var(--surface)" />
        <text x="601" y="467" textAnchor="middle" fill="var(--on-surface)" fontSize="10" fontWeight="600" letterSpacing="0.6" fontFamily={MONO}>
          Apply changes
        </text>
      </svg>
    </div>
  );
}

function AtelierCover() {
  return (
    <div
      className="cover-art"
      aria-hidden="true"
      style={{ background: "linear-gradient(155deg, var(--surface) 0%, var(--on-surface-3) 100%)" }}
    >
      <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" role="presentation">
        <circle cx="596" cy="150" r="82" fill="var(--on-surface)" />
        <circle cx="596" cy="150" r="112" fill="none" stroke="var(--on-surface)" strokeOpacity="0.2" strokeWidth="1" />
        <text x="180" y="104" fill="var(--on-surface)" fontSize="9.5" letterSpacing="2.4" fontFamily={MONO}>
          ATELIER NIRA — SELECTED WORKS
        </text>
        <text x="180" y="124" fill="var(--on-surface-2)" fontSize="9.5" letterSpacing="2.4" fontFamily={MONO}>
          ARCHITECTURE OF LIGHT · 2026
        </text>

        {/* Concentric arch — the studio's mark */}
        <path d="M194 500 V302 A118 118 0 0 1 430 302 V500 Z" fill="var(--on-surface)" />
        <path d="M236 500 V308 A76 76 0 0 1 388 308 V500 Z" fill="var(--surface-soft)" />
        <path d="M272 500 V320 A40 40 0 0 1 352 320 V500 Z" fill="var(--on-surface)" />
        <rect x="292" y="404" width="40" height="60" rx="4" fill="var(--surface)" />
        <line x1="110" y1="500" x2="690" y2="500" stroke="var(--on-surface)" strokeOpacity="0.4" strokeWidth="1.2" />

        <text x="448" y="428" fill="var(--on-surface)" fontSize="112" fontWeight="600" letterSpacing="-4" fontFamily={DISPLAY}>
          Nira
        </text>
        <text x="456" y="466" fill="var(--on-surface-2)" fontSize="20" fontWeight="500" fontFamily={DISPLAY}>
          Space, held in light.
        </text>

        <g stroke="var(--on-surface)" strokeOpacity="0.5" strokeWidth="1">
          <path d="M448 500 V512 M430 506 H466" />
          <path d="M612 500 V512 M594 506 H630" />
        </g>
        <text x="630" y="538" textAnchor="end" fill="var(--on-surface-2)" fontSize="8.5" letterSpacing="1.6" fontFamily={MONO}>
          23°02′ N · 72°35′ E
        </text>
        <text x="448" y="302" fill="var(--on-surface-2)" fontSize="9.5" letterSpacing="1.8" fontFamily={MONO}>
          (01) — COURTYARD HOUSE
        </text>
        <path d="M448 316 H580" stroke="var(--on-surface)" strokeOpacity="0.35" />
      </svg>
    </div>
  );
}

function ParcelCover() {
  const rows = [
    { name: "Northwind rebrand", status: "In review", progress: 0.72, tone: 0 },
    { name: "Casa Lumen site", status: "In progress", progress: 0.46, tone: 1 },
    { name: "Q3 lookbook", status: "Delivered", progress: 0.94, tone: 2 },
  ];
  const tones = ["var(--on-surface)", "var(--on-surface-2)", "var(--on-surface-3)"];

  return (
    <div className="cover-art" aria-hidden="true">
      <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" role="presentation">
        <circle cx="700" cy="86" r="150" fill="var(--on-surface)" opacity="0.05" />
        <circle cx="90" cy="520" r="120" fill="var(--surface)" opacity="0.6" />

        {/* Dashboard window */}
        <rect
          x="104"
          y="88"
          width="592"
          height="424"
          rx="26"
          fill="var(--surface)"
          stroke="var(--on-surface)"
          strokeOpacity="0.12"
          strokeWidth="1.5"
        />
        <path
          d="M130 88 H248 V512 H130 A26 26 0 0 1 104 486 V114 A26 26 0 0 1 130 88 Z"
          fill="var(--surface-soft)"
        />
        <circle cx="140" cy="124" r="9" fill="var(--on-surface)" />
        <path
          d="M136 124 L139 127 L145 121"
          stroke="var(--surface)"
          strokeWidth="1.6"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text x="156" y="128.5" fill="var(--on-surface)" fontSize="14" fontWeight="600" letterSpacing="-0.3" fontFamily={DISPLAY}>
          Parcel
        </text>

        {["Overview", "Projects", "Files", "Invoices", "Messages"].map((item, index) => {
          const y = 168 + index * 38;
          const active = index === 0;
          return (
            <g key={item}>
              {active && <rect x="118" y={y} width="118" height="30" rx="10" fill="var(--on-surface)" />}
              <rect
                x="130"
                y={y + 10}
                width="10"
                height="10"
                rx="3"
                fill={active ? "var(--surface)" : "var(--on-surface-3)"}
              />
              <text
                x="150"
                y={y + 19.5}
                fill={active ? "var(--surface)" : "var(--on-surface-2)"}
                fontSize="10.5"
                fontWeight={active ? "600" : "400"}
                fontFamily={MONO}
              >
                {item}
              </text>
            </g>
          );
        })}
        <rect x="118" y="448" width="118" height="42" rx="12" fill="var(--surface)" stroke="var(--on-surface)" strokeOpacity="0.1" />
        <circle cx="138" cy="469" r="9" fill="var(--on-surface)" />
        <text x="138" y="472.5" textAnchor="middle" fill="var(--surface)" fontSize="8.5" fontWeight="600" fontFamily={MONO}>
          M
        </text>
        <text x="154" y="466" fill="var(--on-surface)" fontSize="9" fontWeight="600" fontFamily={MONO}>Maya R.</text>
        <text x="154" y="478" fill="var(--on-surface-3)" fontSize="8" fontFamily={MONO}>Studio lead</text>

        {/* Header */}
        <text x="272" y="172" fill="var(--on-surface)" fontSize="21" fontWeight="600" letterSpacing="-0.6" fontFamily={DISPLAY}>
          Good morning, Maya.
        </text>
        <text x="272" y="190" fill="var(--on-surface-2)" fontSize="10" fontFamily={MONO}>
          Three projects need your attention today.
        </text>
        <circle cx="672" cy="128" r="14" fill="var(--surface-soft)" />
        <circle cx="672" cy="124" r="4" fill="var(--on-surface)" />
        <path d="M664 136 C666 131 678 131 680 136" stroke="var(--on-surface)" strokeWidth="1.6" fill="none" strokeLinecap="round" />

        {/* Stat cards */}
        {[
          { label: "Active projects", value: "04", x: 272 },
          { label: "Awaiting payment", value: "02", x: 402 },
          { label: "Files this month", value: "07", x: 532 },
        ].map((stat) => (
          <g key={stat.label}>
            <rect x={stat.x} y="208" width="114" height="74" rx="14" fill="var(--surface)" stroke="var(--on-surface)" strokeOpacity="0.1" />
            <text x={stat.x + 15} y="238" fill="var(--on-surface-2)" fontSize="8.5" fontFamily={MONO}>
              {stat.label}
            </text>
            <text x={stat.x + 15} y="266" fill="var(--on-surface)" fontSize="25" fontWeight="600" letterSpacing="-0.8" fontFamily={MONO}>
              {stat.value}
            </text>
          </g>
        ))}

        {/* Project list */}
        <rect x="272" y="298" width="374" height="180" rx="16" fill="var(--surface)" stroke="var(--on-surface)" strokeOpacity="0.1" />
        <text x="290" y="322" fill="var(--on-surface-2)" fontSize="8.5" letterSpacing="1.3" fontFamily={MONO}>
          ACTIVE WORK
        </text>
        {rows.map((row, index) => {
          const y = 338 + index * 44;
          const tone = tones[row.tone];
          return (
            <g key={row.name}>
              <circle cx="298" cy={y + 14} r="9" fill={tone} opacity="0.16" />
              <circle cx="298" cy={y + 14} r="3.5" fill={tone} />
              <text x="316" y={y + 11} fill="var(--on-surface)" fontSize="10.5" fontWeight="500" fontFamily={MONO}>
                {row.name}
              </text>
              <text x="316" y={y + 25} fill="var(--on-surface-3)" fontSize="8.5" fontFamily={MONO}>
                {row.status}
              </text>
              <rect x="500" y={y + 8} width="126" height="5" rx="2.5" fill="var(--on-surface)" fillOpacity="0.1" />
              <rect x="500" y={y + 8} width={126 * row.progress} height="5" rx="2.5" fill={tone} />
              <text x="626" y={y + 24} textAnchor="end" fill="var(--on-surface-2)" fontSize="8.5" fontFamily={MONO}>
                {Math.round(row.progress * 100)}%
              </text>
              {index < rows.length - 1 && <line x1="290" y1={y + 36} x2="628" y2={y + 36} stroke="var(--on-surface)" strokeOpacity="0.08" />}
            </g>
          );
        })}

        {/* Floating inverted card */}
        <rect x="572" y="372" width="136" height="126" rx="20" fill="var(--on-surface)" />
        <circle cx="596" cy="396" r="10" fill="var(--surface)" fillOpacity="0.2" />
        <path
          d="M591.5 396 L595 399.5 L601 393"
          stroke="var(--surface)"
          strokeWidth="1.6"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text x="590" y="442" fill="var(--surface)" fontSize="34" fontWeight="600" letterSpacing="-1" fontFamily={DISPLAY}>
          42%
        </text>
        <text x="590" y="462" fill="var(--surface)" fillOpacity="0.78" fontSize="9.5" fontFamily={MONO}>
          less status-chasing
        </text>
        <rect x="590" y="474" width="56" height="4" rx="2" fill="var(--surface)" fillOpacity="0.25" />
        <rect x="590" y="474" width="38" height="4" rx="2" fill="var(--surface)" />
      </svg>
    </div>
  );
}
