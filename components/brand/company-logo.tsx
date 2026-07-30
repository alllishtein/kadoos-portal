import Image from "next/image";
import Link from "next/link";

import {
  COMPANY_LOGO_ALT,
  COMPANY_LOGO_PATH,
  COMPANY_NAME_FA,
} from "@/lib/brand/constants";
import { cn } from "@/lib/utils/cn";

type CompanyLogoProps = {
  href?: string;
  className?: string;
  imageClassName?: string;
  showName?: boolean;
  priority?: boolean;
};

/**
 * Official Kadoos mark — dark-background asset; keep on neutral/dark surround.
 */
export function CompanyLogo({
  href = "/",
  className,
  imageClassName,
  showName = false,
  priority = false,
}: CompanyLogoProps) {
  const content = (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <span className="inline-flex shrink-0 overflow-hidden rounded-sm bg-[#222222]">
        <Image
          src={COMPANY_LOGO_PATH}
          alt={COMPANY_LOGO_ALT}
          width={160}
          height={64}
          priority={priority}
          className={cn("h-12 w-auto object-contain sm:h-14", imageClassName)}
        />
      </span>
      {showName ? (
        <span className="min-w-0 truncate text-sm font-bold text-ink sm:text-base">
          {COMPANY_NAME_FA}
        </span>
      ) : null}
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} className="inline-flex focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line">
      {content}
    </Link>
  );
}
