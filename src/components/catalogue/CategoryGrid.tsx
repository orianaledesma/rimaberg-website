import Link from "next/link";
import Image from "next/image";
import { getLocale } from "next-intl/server";
import type { Locale } from "@/i18n/locales";
import { getByCategory, getAllProducts, getHomeCategories, type Category } from "@/data/catalogue";
import { blurFor } from "@/data/blur";

/**
 * Tile image: prefer the category's hand-picked photo, then fall back to the
 * first photo of the category (or any piece) so a tile is never blank.
 */
async function pickImage(category: Category): Promise<string> {
  if (category.image) return category.image;
  const piece = (await getByCategory(category.slug))[0] ?? (await getAllProducts())[0];
  return piece?.images[0] ?? "";
}

/**
 * Category showcase — one tile per category, each a photo with the category
 * name on a translucent rule across the top. Every tile deep-links to its
 * catalogue filter.
 *
 * Pass `categories` to control the set (e.g. the full nav set on the catalogue
 * "all" view). With no prop it shows the home-flagged categories (Rima's pick).
 */
export default async function CategoryGrid({ categories }: { categories?: Category[] }) {
  const locale = (await getLocale()) as Locale;
  const cats = categories ?? (await getHomeCategories());

  const tiles = await Promise.all(
    cats.map(async (c) => ({
      slug: c.slug,
      label: c.name[locale] || c.name.en || c.slug,
      href: `/catalogue?category=${c.slug}`,
      image: await pickImage(c),
    })),
  );

  return (
    <div className="rb-catcard-grid">
      {tiles.map((tile) => (
        <Link key={tile.slug} href={tile.href} className="rb-catcard" aria-label={tile.label}>
          {tile.image && (
            <Image
              src={tile.image}
              alt=""
              fill
              sizes="(max-width: 860px) 50vw, 25vw"
              placeholder={blurFor(tile.image) ? "blur" : "empty"}
              blurDataURL={blurFor(tile.image)}
              className="rb-catcard-img"
              style={{ objectFit: "cover" }}
            />
          )}
          <div className="rb-catcard-label">
            <span className="rb-eyebrow">{tile.label}</span>
            <span aria-hidden="true">→</span>
          </div>
        </Link>
      ))}
    </div>
  );
}
