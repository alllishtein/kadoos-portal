import type { HomeFaqItem } from "@/lib/website/home-content";
import { WebsiteFaq } from "@/components/website/website-faq";

type HomeFaqAccordionProps = {
  items: HomeFaqItem[];
  className?: string;
};

/**
 * Home FAQ preview — reuses shared WebsiteFaq accordion.
 */
export function HomeFaqAccordion({ items, className }: HomeFaqAccordionProps) {
  return <WebsiteFaq items={items} className={className} idPrefix="home-faq" />;
}
