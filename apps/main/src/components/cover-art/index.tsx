interface CoverArtProps {
  accent: string;
  seed: number;
  className?: string;
}

/** Monochrome wireframe study — an object proof, not a decorative cover. */
const CoverArt = ({ seed, className = "" }: CoverArtProps) => {
  const x = 118 + (seed % 3) * 46;
  const y = 96 + (seed % 2) * 34;

  return (
    <div
      className={`relative overflow-hidden border border-[var(--rule)] bg-[var(--paper)] ${className}`}
    >
      <svg
        aria-hidden="true"
        className="absolute inset-0 h-full w-full text-[var(--ink)]"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        stroke="currentColor"
        viewBox="0 0 400 300"
      >
        <g strokeOpacity="0.5" strokeWidth="0.8">
          <path
            d={`M${x} ${y - 72} L${x + 62} ${y - 36} L${x + 62} ${y + 40} L${x} ${y + 78} L${x - 62} ${y + 40} L${x - 62} ${y - 36} Z`}
          />
          <path d={`M${x - 62} ${y - 36} L${x} ${y} L${x + 62} ${y - 36} M${x} ${y} V${y + 78}`} />
          <path d={`M${x - 62} ${y + 40} L${x} ${y} L${x + 62} ${y + 40}`} strokeOpacity="0.22" />
        </g>
        <g strokeOpacity="0.16" strokeWidth="0.7">
          {Array.from({ length: 9 }, (_, i) => y - 82 + i * 20).map((lineY) => (
            <path d={`M${x - 96} ${lineY} H${x + 96}`} key={lineY} />
          ))}
        </g>
        <g strokeOpacity="0.28" strokeWidth="0.8">
          <path d={`M32 246 H368 M32 254 H368`} />
        </g>
        <text
          className="font-mono"
          fill="currentColor"
          fillOpacity="0.45"
          fontSize="9"
          letterSpacing="3"
          x="32"
          y="274"
        >
          FIG. 0{seed} / OBJECT STUDY
        </text>
      </svg>
    </div>
  );
};

export default CoverArt;
