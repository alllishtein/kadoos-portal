import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { SearchInput } from "@/components/search/search-input";
import { SearchPagination } from "@/components/search/search-pagination";
import { SearchResults } from "@/components/search/search-results";
import { Alert } from "@/components/ui/alert";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import type { SearchResponse } from "@/lib/services/search/dto";

export const metadata: Metadata = { title: "جستجوی سراسری" };

const PAGE_SIZE = 10;

type PageProps = {
  searchParams: Promise<Record<string, string | undefined>>;
};

function parsePage(raw: string | undefined): number {
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

async function searchViaApi(
  query: string,
  page: number,
  types?: string,
): Promise<SearchResponse | null> {
  const requestHeaders = await headers();
  const forwardedHost = requestHeaders.get("x-forwarded-host");
  const host = (forwardedHost ?? requestHeaders.get("host") ?? "localhost")
    .split(",")[0]
    .trim();
  const forwardedProto = requestHeaders.get("x-forwarded-proto");
  const protocol =
    forwardedProto?.split(",")[0].trim() ||
    (host.startsWith("localhost") ? "http" : "https");
  const url = new URL("/api/search", `${protocol}://${host}`);
  url.searchParams.set("q", query);
  url.searchParams.set("limit", String(PAGE_SIZE));
  url.searchParams.set("offset", String((page - 1) * PAGE_SIZE));
  if (types) url.searchParams.set("types", types);

  const cookie = requestHeaders.get("cookie");
  const response = await fetch(url, {
    cache: "no-store",
    headers: cookie ? { cookie } : undefined,
  });
  if (!response.ok) return null;
  return (await response.json()) as SearchResponse;
}

export default async function SearchPage({ searchParams }: PageProps) {
  await requireAuth();
  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  const page = parsePage(params.page);
  const searchable = query.length >= 2 && query.length <= 100;
  const response = searchable
    ? await searchViaApi(query, page, params.types)
    : null;

  if (response && response.total > 0) {
    const totalPages = Math.ceil(response.total / PAGE_SIZE);
    if (page > totalPages) {
      const next = new URLSearchParams();
      next.set("q", query);
      if (params.types) next.set("types", params.types);
      if (totalPages > 1) next.set("page", String(totalPages));
      redirect(`/search?${next.toString()}`);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="GLOBAL SEARCH · M2"
        title="جستجوی سراسری"
        dwgNo="SRC-01"
        description="جستجو در موجودیت‌های قابل‌دسترسی شما؛ هر نتیجه همچنان در مقصد کنترل دسترسی می‌شود."
      />

      <form
        action="/search"
        method="get"
        className="grid gap-2 border border-ink/20 bg-paper-dim/25 p-3 sm:grid-cols-[1fr_auto]"
      >
        {params.types ? (
          <input type="hidden" name="types" value={params.types} />
        ) : null}
        <SearchInput defaultValue={query} />
        <button
          type="submit"
          className="h-11 border border-blueprint bg-blueprint px-5 text-sm font-medium text-paper hover:bg-blueprint-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line"
        >
          جستجو
        </button>
      </form>

      {query.length === 1 ? (
        <Alert title="عبارت کوتاه است">
          برای شروع جستجو حداقل دو نویسه وارد کنید.
        </Alert>
      ) : null}
      {query.length > 100 ? (
        <Alert tone="error" title="عبارت طولانی است">
          عبارت جستجو باید حداکثر ۱۰۰ نویسه باشد.
        </Alert>
      ) : null}
      {searchable && !response ? (
        <Alert tone="error" title="جستجو انجام نشد">
          دریافت نتایج ممکن نبود. دوباره تلاش کنید.
        </Alert>
      ) : null}

      <div className="border border-ink/20 bg-paper">
        {response ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/15 px-3 py-2 text-xs text-ink-soft">
              <span>
                نتایج برای «<strong className="text-ink">{response.query}</strong>»
              </span>
              <span data-latin-nums="true">
                {response.total.toLocaleString("fa-IR")} نتیجه
              </span>
            </div>
            <SearchResults hits={response.results} query={query} />
          </>
        ) : (
          <SearchResults hits={[]} query={query} />
        )}
      </div>

      {response ? (
        <SearchPagination
          total={response.total}
          page={page}
          pageSize={PAGE_SIZE}
          searchParams={params}
        />
      ) : null}
    </div>
  );
}
