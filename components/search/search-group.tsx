import type { SearchHit } from "@/lib/services/search/dto";

import { SearchItem } from "./search-item";

type SearchGroupProps = {
  label: string;
  hits: SearchHit[];
  startIndex?: number;
  selectedIndex?: number;
  onSelect?: (index: number) => void;
  onOpen?: (hit: SearchHit) => void;
  pinnedKeys?: Set<string>;
  onTogglePin?: (hit: SearchHit) => void;
};

export function SearchGroup({
  label,
  hits,
  startIndex,
  selectedIndex,
  onSelect,
  onOpen,
  pinnedKeys,
  onTogglePin,
}: SearchGroupProps) {
  if (hits.length === 0) return null;

  return (
    <section aria-label={label}>
      <h2 className="border-b border-ink/15 bg-paper-dim/35 px-3 py-1.5 font-mono text-[10px] tracking-widest text-ink-soft">
        {"// "}
        {label}
      </h2>
      <div>
        {hits.map((hit, localIndex) => {
          const index =
            startIndex == null ? undefined : startIndex + localIndex;
          return (
            <SearchItem
              key={`${hit.type}:${hit.id}`}
              hit={hit}
              index={index}
              selected={index != null && selectedIndex === index}
              onSelect={onSelect}
              onOpen={onOpen}
              pinned={pinnedKeys?.has(`${hit.type}:${hit.id}`)}
              onTogglePin={onTogglePin}
            />
          );
        })}
      </div>
    </section>
  );
}
