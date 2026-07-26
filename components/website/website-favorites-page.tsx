"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

import {
  listCompareServiceSlugs,
  listFavorites,
  type CxContentRef,
} from "@/lib/website/cx-storage";
import { WebsiteFavoriteButton } from "@/components/website/website-favorite-button";

function favSubscribe(cb: () => void) {
  if (typeof window === "undefined") return () => undefined;
  const h = () => cb();
  window.addEventListener("storage", h);
  window.addEventListener("kadoos-cx-fav", h);
  return () => {
    window.removeEventListener("storage", h);
    window.removeEventListener("kadoos-cx-fav", h);
  };
}

function compareSubscribe(cb: () => void) {
  if (typeof window === "undefined") return () => undefined;
  const h = () => cb();
  window.addEventListener("storage", h);
  window.addEventListener("kadoos-cx-compare", h);
  return () => {
    window.removeEventListener("storage", h);
    window.removeEventListener("kadoos-cx-compare", h);
  };
}

const EMPTY_FAVORITES: CxContentRef[] = [];
const EMPTY_COMPARE: string[] = [];

export function WebsiteFavoritesPageView() {
  const favorites = useSyncExternalStore(
    favSubscribe,
    listFavorites,
    () => EMPTY_FAVORITES,
  );
  const compare = useSyncExternalStore(
    compareSubscribe,
    listCompareServiceSlugs,
    () => EMPTY_COMPARE,
  );

  return (
    <div className="mx-auto flex max-w-[var(--site-max)] flex-col gap-8 px-4 py-10 sm:px-6">
      <header>
        <p className="website-eyebrow text-line">{"// FAVORITES"}</p>
        <h1 className="website-h1 mt-2 text-ink">علاقه‌مندی‌ها و مقایسه</h1>
        <p className="website-body mt-2 text-ink-soft">
          ذخیره‌ها فقط روی همین دستگاه نگه‌داری می‌شوند — بدون کوکی رضایت.
        </p>
      </header>

      <section>
        <h2 className="text-sm font-semibold text-ink">علاقه‌مندی‌ها</h2>
        {favorites.length === 0 ? (
          <p className="mt-3 text-sm text-ink-soft">هنوز موردی ذخیره نشده است.</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {favorites.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 border border-ink/15 px-3 py-2"
              >
                <div>
                  <Link
                    href={item.href}
                    className="text-sm text-blueprint underline-offset-2 hover:underline"
                  >
                    {item.title}
                  </Link>
                  <p className="text-[10px] text-ink-soft">{item.kind}</p>
                </div>
                <WebsiteFavoriteButton item={item} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-sm font-semibold text-ink">مقایسه خدمات</h2>
        {compare.length === 0 ? (
          <p className="mt-3 text-sm text-ink-soft">
            از صفحه خدمات تا ۳ مورد را برای مقایسه انتخاب کنید.
          </p>
        ) : (
          <p className="mt-3 text-sm">
            <Link
              href={`/services/compare?ids=${compare.join(",")}`}
              className="text-blueprint underline"
            >
              مشاهده مقایسه ({compare.length})
            </Link>
          </p>
        )}
        <Link
          href="/services"
          className="mt-2 inline-block text-xs text-ink-soft underline"
        >
          رفتن به خدمات
        </Link>
      </section>
    </div>
  );
}
