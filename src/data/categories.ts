/**
 * Catalogue categories.
 *
 * Categories are now managed in /admin, backed by the Supabase `categories`
 * table (see supabase/add-categories.sql). The async selectors live in
 * src/data/catalogue.ts (getCategories / getNavCategories / getHomeCategories).
 *
 * This module keeps the *types* plus a STATIC fallback used whenever Supabase
 * is unavailable, so the site keeps rendering the original set of categories.
 *
 * `all` and `new` remain virtual filters (not stored on products or in the
 * table): "all" clears the filter, "new" surfaces pieces flagged `isNew`.
 */

/** A category slug is any string (they're user-defined in /admin now). */
export type CategorySlug = string;

/** A managed category, as read from the DB (or the static fallback). */
export interface Category {
  /** URL slug + product.category value. */
  slug: string;
  /** Localized display name. */
  name: { en: string; lt: string };
  /** Home tile photo (path/url); empty → fall back to a piece's photo. */
  image: string;
  sortOrder: number;
  /** Appears in the home category tiles. */
  showOnHome: boolean;
  /** Appears in the category filter nav / catalogue "all" grid. */
  showInNav: boolean;
  published: boolean;
}

/**
 * Static fallback — mirrors the seed in supabase/add-categories.sql. Used only
 * when Supabase is not configured or a read fails, so the catalogue never goes
 * blank. Edits made in /admin override this at runtime.
 */
export const STATIC_CATEGORIES: Category[] = [
  { slug: "earrings",   name: { en: "Earrings",   lt: "Auskarai" },   image: "/products/NYOT6592.JPG", sortOrder: 1,  showOnHome: true,  showInNav: true,  published: true },
  { slug: "rings",      name: { en: "Rings",      lt: "Žiedai" },     image: "/products/POMT3567.JPG", sortOrder: 2,  showOnHome: true,  showInNav: true,  published: true },
  { slug: "pendants",   name: { en: "Pendants",   lt: "Pakabukai" },  image: "/products/DKIV8831.JPEG", sortOrder: 3, showOnHome: true,  showInNav: true,  published: true },
  { slug: "engagement", name: { en: "Engagement", lt: "Sužadėtuvių" }, image: "/products/ERGF9671.JPG", sortOrder: 4, showOnHome: true,  showInNav: true,  published: true },
  { slug: "bracelets",  name: { en: "Bracelets",  lt: "Apyrankės" },  image: "",                       sortOrder: 5,  showOnHome: false, showInNav: true,  published: true },
  // NOTE: "carrousel" is NOT a category. It's a system collection that feeds
  // the home hero only (pieces in src/data/products.manual.ts) and is excluded
  // from the catalogue by getAllProducts() — so it never belongs in this list
  // nor in the /admin categories manager.
];

/**
 * Real product category slugs (excludes the virtual "all"/"new"). Derived from
 * the static fallback — the runtime source of truth is the DB via
 * getCategories() in catalogue.ts.
 */
export const PRODUCT_CATEGORIES: CategorySlug[] = STATIC_CATEGORIES.map((c) => c.slug);
