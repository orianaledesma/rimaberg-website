import { adminClient } from "@/lib/supabase";

/** Full category row as stored in Supabase (admin view — includes drafts). */
export interface AdminCategoryRow {
  slug: string;
  name_en: string;
  name_lt: string;
  image: string;
  sort_order: number;
  show_on_home: boolean;
  show_in_nav: boolean;
  published: boolean;
}

const FIELDS =
  "slug,name_en,name_lt,image,sort_order,show_on_home,show_in_nav,published";

function normalize(row: Record<string, unknown>): AdminCategoryRow {
  return {
    slug: String(row.slug ?? ""),
    name_en: String(row.name_en ?? ""),
    name_lt: String(row.name_lt ?? ""),
    image: String(row.image ?? ""),
    sort_order: Number(row.sort_order ?? 0) || 0,
    show_on_home: Boolean(row.show_on_home),
    show_in_nav: Boolean(row.show_in_nav),
    published: Boolean(row.published),
  };
}

/** All categories (incl. unpublished) ordered for the admin list. */
export async function listCategories(): Promise<AdminCategoryRow[]> {
  const db = adminClient();
  if (!db) return [];
  const { data, error } = await db
    .from("categories")
    .select(FIELDS)
    .order("sort_order", { ascending: true });
  if (error || !data) return [];
  return data.map(normalize);
}

/** A single category by slug, or null. */
export async function getCategoryRow(slug: string): Promise<AdminCategoryRow | null> {
  const db = adminClient();
  if (!db) return null;
  const { data, error } = await db.from("categories").select(FIELDS).eq("slug", slug).single();
  if (error || !data) return null;
  return normalize(data);
}

/** How many products reference a category (used to block orphaning deletes). */
export async function countProductsInCategory(slug: string): Promise<number> {
  const db = adminClient();
  if (!db) return 0;
  const { count, error } = await db
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("category", slug);
  if (error || count == null) return 0;
  return count;
}
