/**
 * Decorative blueprint atmosphere for the Home hero (no photos required).
 * Pure SVG — safe for SSR, respects reduced-motion via parent CSS.
 */
export function HomeHeroBlueprintArt() {
  return (
    <svg
      className="h-full w-full text-line"
      viewBox="0 0 1200 800"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <g opacity="0.35" stroke="currentColor" strokeWidth="1">
        <rect x="80" y="120" width="420" height="280" />
        <line x1="80" y1="200" x2="500" y2="200" />
        <line x1="200" y1="120" x2="200" y2="400" />
        <line x1="320" y1="120" x2="320" y2="400" />
        <circle cx="290" cy="300" r="48" />
        <path d="M560 160h280v200H560z" />
        <path d="M560 160l140-60 140 60" />
        <path d="M640 360v120h120V360" />
        <path d="M820 420h260v200H820z" />
        <path d="M820 480h260M880 420v200M980 420v200" />
        <path d="M120 520h320v160H120z" />
        <path d="M120 580h320M200 520v160M280 520v160" />
        <line x1="40" y1="40" x2="40" y2="760" strokeDasharray="4 6" />
        <line x1="40" y1="760" x2="1160" y2="760" strokeDasharray="4 6" />
        <line x1="1160" y1="40" x2="1160" y2="760" strokeDasharray="4 6" />
        <line x1="40" y1="40" x2="1160" y2="40" strokeDasharray="4 6" />
      </g>
      <g opacity="0.2" stroke="currentColor" strokeWidth="1">
        <path d="M600 80v640M100 400h1000" strokeDasharray="2 10" />
      </g>
    </svg>
  );
}
