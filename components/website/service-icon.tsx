import type { ServiceIconId } from "@/lib/website/services-content";

type ServiceIconProps = {
  id: ServiceIconId;
  className?: string;
};

/**
 * Line-motif discipline icons for services (blueprint aesthetic).
 * Decorative — parent should provide accessible title text.
 */
export function ServiceIcon({ id, className = "h-8 w-8" }: ServiceIconProps) {
  const common = {
    className,
    viewBox: "0 0 32 32",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
    "aria-hidden": true as const,
  };

  switch (id) {
    case "epc":
      return (
        <svg {...common}>
          <rect x="4" y="8" width="10" height="16" stroke="currentColor" strokeWidth="1.5" />
          <rect x="18" y="12" width="10" height="12" stroke="currentColor" strokeWidth="1.5" />
          <path d="M9 8V4h14v8" stroke="currentColor" strokeWidth="1.5" />
          <path d="M4 20h24" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case "industrial":
      return (
        <svg {...common}>
          <path
            d="M6 26V14l6-4v4l6-4v16M18 26V12l8 4v10"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path d="M4 26h24" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case "civil":
      return (
        <svg {...common}>
          <path d="M4 24h24M8 24V12l8-6 8 6v12" stroke="currentColor" strokeWidth="1.5" />
          <path d="M14 24v-6h4v6" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case "mechanical":
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="5" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M16 4v4M16 24v4M4 16h4M24 16h4M7.5 7.5l2.8 2.8M21.7 21.7l2.8 2.8M7.5 24.5l2.8-2.8M21.7 10.3l2.8-2.8"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      );
    case "electrical":
      return (
        <svg {...common}>
          <path
            d="M14 4 8 18h7l-1 10 8-16h-7l1-8z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "oil-gas":
      return (
        <svg {...common}>
          <path
            d="M10 26c0-6 6-8 6-14 0-4-2-6-2-6s4 3 4 8c0 5-2 8-2 12"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path d="M6 26h20" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="22" cy="10" r="3" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case "pm":
      return (
        <svg {...common}>
          <path d="M6 8h20M6 16h14M6 24h10" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="24" cy="16" r="3" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="20" cy="24" r="3" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case "consulting":
      return (
        <svg {...common}>
          <rect x="6" y="6" width="20" height="16" stroke="currentColor" strokeWidth="1.5" />
          <path d="M10 12h12M10 16h8" stroke="currentColor" strokeWidth="1.5" />
          <path d="M12 22v4h8v-4" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    default:
      return null;
  }
}
