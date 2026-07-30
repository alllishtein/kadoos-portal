import type {
  SearchEntityType,
  SearchHit,
} from "@/lib/services/search/dto";

import { SearchGroup } from "./search-group";

type ResultGroup = {
  key: string;
  label: string;
  types: SearchEntityType[];
};

export const SEARCH_RESULT_GROUPS: ResultGroup[] = [
  { key: "users", label: "کاربران", types: ["USER"] },
  { key: "companies", label: "شرکت‌ها", types: ["COMPANY"] },
  { key: "projects", label: "پروژه‌ها", types: ["PROJECT"] },
  { key: "tickets", label: "تیکت‌ها", types: ["TICKET"] },
  { key: "recruitment", label: "جذب و همکاری", types: ["RECRUITMENT"] },
  {
    key: "operations",
    label: "عملیات",
    types: ["MISSION", "SITE_VISIT"],
  },
  {
    key: "payroll",
    label: "حقوق و دستمزد",
    types: ["EMPLOYEE", "PAYROLL_RUN"],
  },
  { key: "finance", label: "مالی", types: ["TRANSACTION"] },
  { key: "audit", label: "حسابرسی", types: ["AUDIT_EVENT"] },
];

export function groupSearchResults(hits: SearchHit[]) {
  const exactHits = hits.filter((hit) => hit.score === 1);
  const federatedHits = hits.filter((hit) => hit.score !== 1);
  const entityGroups = SEARCH_RESULT_GROUPS.map((group) => ({
    ...group,
    hits: federatedHits.filter((hit) => group.types.includes(hit.type)),
  })).filter((group) => group.hits.length > 0);

  return exactHits.length > 0
    ? [
        {
          key: "exact",
          label: "تطابق دقیق",
          types: [] as SearchEntityType[],
          hits: exactHits,
        },
        ...entityGroups,
      ]
    : entityGroups;
}

export function orderedSearchResults(hits: SearchHit[]): SearchHit[] {
  return groupSearchResults(hits).flatMap((group) => group.hits);
}

type SearchResultsProps = {
  hits: SearchHit[];
  query?: string;
  loading?: boolean;
  selectedIndex?: number;
  onSelect?: (index: number) => void;
  onOpen?: (hit: SearchHit) => void;
  className?: string;
  pinned?: SearchHit[];
  recent?: SearchHit[];
  pinnedKeys?: Set<string>;
  onTogglePin?: (hit: SearchHit) => void;
};

export function SearchResults({
  hits,
  query,
  loading = false,
  selectedIndex,
  onSelect,
  onOpen,
  className,
  pinned = [],
  recent = [],
  pinnedKeys,
  onTogglePin,
}: SearchResultsProps) {
  if (loading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className={`px-4 py-10 text-center text-sm text-ink-soft ${className ?? ""}`}
      >
        در حال جستجو…
      </div>
    );
  }

  if (!query || query.trim().length < 2) {
    if (pinned.length === 0 && recent.length === 0) {
      return (
        <div className={`px-4 py-10 text-center ${className ?? ""}`}>
          <p className="text-sm font-medium text-ink">
            حداقل دو نویسه وارد کنید
          </p>
          <p className="mt-1 text-xs text-ink-soft">
            نام، شماره، کد پروژه یا شناسه دقیق قابل جستجو است. نتایج اخیر و
            سنجاق‌شده اینجا نمایش داده می‌شوند.
          </p>
        </div>
      );
    }

    const historyGroups = [
      pinned.length > 0
        ? { key: "pinned", label: "سنجاق‌شده", hits: pinned }
        : null,
      recent.length > 0
        ? { key: "recent", label: "اخیراً بازدید شده", hits: recent }
        : null,
    ].filter((group): group is { key: string; label: string; hits: SearchHit[] } =>
      group != null,
    );

    const indexedGroups = historyGroups.map((group, index) => ({
      ...group,
      startIndex: historyGroups
        .slice(0, index)
        .reduce((total, prior) => total + prior.hits.length, 0),
    }));

    return (
      <div
        role={onSelect ? "listbox" : undefined}
        aria-label={onSelect ? "نتایج اخیر و سنجاق‌شده" : undefined}
        className={className}
      >
        {indexedGroups.map((group) => (
          <SearchGroup
            key={group.key}
            label={group.label}
            hits={group.hits}
            startIndex={onSelect ? group.startIndex : undefined}
            selectedIndex={selectedIndex}
            onSelect={onSelect}
            onOpen={onOpen}
            pinnedKeys={pinnedKeys}
            onTogglePin={onTogglePin}
          />
        ))}
      </div>
    );
  }

  if (hits.length === 0) {
    return (
      <div
        role="status"
        className={`px-4 py-10 text-center ${className ?? ""}`}
      >
        <p className="text-sm font-medium text-ink">نتیجه‌ای پیدا نشد</p>
        <p className="mt-1 text-xs text-ink-soft">
          عبارت دیگری را امتحان کنید یا از املای شناسه مطمئن شوید.
        </p>
      </div>
    );
  }

  const groups = groupSearchResults(hits);
  const indexedGroups = groups.map((group, index) => ({
    ...group,
    startIndex: groups
      .slice(0, index)
      .reduce((total, prior) => total + prior.hits.length, 0),
  }));

  return (
    <div
      role={onSelect ? "listbox" : undefined}
      aria-label={onSelect ? "نتایج جستجو" : undefined}
      className={className}
    >
      {indexedGroups.map((group) => (
        <SearchGroup
          key={group.key}
          label={group.label}
          hits={group.hits}
          startIndex={onSelect ? group.startIndex : undefined}
          selectedIndex={selectedIndex}
          onSelect={onSelect}
          onOpen={onOpen}
          pinnedKeys={pinnedKeys}
          onTogglePin={onTogglePin}
        />
      ))}
    </div>
  );
}
