/** The few drawings the page repeats. Decorative, so hidden from screen readers. */

const BARS = (
  <>
    <rect x="1" y="12" width="4" height="6" rx="1" />
    <rect x="6.5" y="8.5" width="4" height="9.5" rx="1" />
    <rect x="12" y="5" width="4" height="13" rx="1" />
    <rect x="17.5" y="1" width="4" height="17" rx="1" />
  </>
);

/** Signal bars struck through. Dark ink by default, or the text colour. */
export function NoSignal({
  color = "#2A211B",
  faded = 0.28,
  size,
}: {
  color?: string;
  faded?: number;
  size?: { width: number; height: number };
}) {
  return (
    <svg {...size} viewBox="0 0 22 18" fill="none" aria-hidden="true">
      <g fill={color} opacity={faded}>
        {BARS}
      </g>
      <path d="M2 2 20 17" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function Signal() {
  return (
    <svg viewBox="0 0 22 18" aria-hidden="true">
      <g fill="currentColor">{BARS}</g>
    </svg>
  );
}

const STROKE = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 3,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

export function Tick() {
  return (
    <svg {...STROKE}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

export function ArrowUp() {
  return (
    <svg {...STROKE}>
      <path d="M12 19V5" />
      <path d="m5.5 11.5 6.5-6.5 6.5 6.5" />
    </svg>
  );
}

export function Chevron() {
  return (
    <svg {...STROKE}>
      <path d="M4 8.5 12 16.5 20 8.5" />
    </svg>
  );
}
