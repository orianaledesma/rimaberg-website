import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/locales";
import { getNavCategories } from "@/data/catalogue";

/**
 * Centred tracked-uppercase category filter. Each item links to the catalogue
 * filtered by category; "all" clears the filter. `active` matches a slug.
 * Categories are read from the DB (managed in /admin) with a static fallback.
 */
export default async function CategoryNav({ active = "all" }: { active?: string }) {
  const t = await getTranslations("categories");
  const locale = (await getLocale()) as Locale;
  const categories = await getNavCategories();

  return (
    <nav
      className="rb-cat-nav"
      style={{
        justifyContent: "center",
        flexWrap: "wrap",
        gap: "clamp(20px, 3vw, 44px)",
        padding: "28px clamp(20px, 4vw, 56px)",
        borderBottom: "1px solid var(--rb-line)",
        background: "var(--rb-bg)",
        color: "var(--rb-ink)",
        position: "sticky",
        top: 0,
        zIndex: 9,
      }}
    >
      <Link href="/catalogue" className={active === "all" ? "is-active" : ""}>
        {t("all")}
      </Link>
      {categories.map((c) => (
        <Link
          key={c.slug}
          href={`/catalogue?category=${c.slug}`}
          className={c.slug === active ? "is-active" : ""}
        >
          {c.name[locale] || c.name.en || c.slug}
        </Link>
      ))}
    </nav>
  );
}
