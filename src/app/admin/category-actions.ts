"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { adminClient } from "@/lib/supabase";
import { requireAdmin } from "@/lib/admin/guard";
import { countProductsInCategory } from "@/lib/admin/categories";

/** Slugify a name into a safe url + product.category value. */
function slugify(raw: string): string {
  return raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function db() {
  const client = adminClient();
  if (!client) throw new Error("Supabase is not configured (missing service role key).");
  return client;
}

/** Refresh every public surface that renders the category nav / tiles. */
function revalidatePublic() {
  revalidatePath("/");
  revalidatePath("/catalogue");
  revalidatePath("/about");
}

/** Create or update a category from the editor form. */
export async function upsertCategory(formData: FormData) {
  await requireAdmin();

  const rawSlug = String(formData.get("slug") ?? "").trim();
  const nameLt = String(formData.get("name_lt") ?? "").trim();
  const nameEn = String(formData.get("name_en") ?? "").trim();
  const isNew = String(formData.get("isNewRecord") ?? "") === "1";

  const slug = slugify(rawSlug || nameEn || nameLt);
  if (!slug) throw new Error("A name or slug is required.");

  // New categories append to the end of the ordering unless one was provided.
  let sortOrder = Number(formData.get("sort_order") ?? 0) || 0;
  if (isNew && sortOrder === 0) {
    const { data } = await db()
      .from("categories")
      .select("sort_order")
      .order("sort_order", { ascending: false })
      .limit(1);
    sortOrder = ((data?.[0]?.sort_order as number | undefined) ?? 0) + 1;
  }

  const record = {
    slug,
    name_en: nameEn,
    name_lt: nameLt,
    image: String(formData.get("image") ?? "").trim(),
    sort_order: sortOrder,
    show_on_home: formData.get("show_on_home") === "on",
    show_in_nav: formData.get("show_in_nav") === "on",
    published: formData.get("published") === "on",
  };

  const { error } = await db().from("categories").upsert(record, { onConflict: "slug" });
  if (error) throw new Error(error.message);

  revalidatePublic();
  revalidatePath("/admin/categories");
  redirect("/admin/categories?saved=1");
}

/** Delete a category — blocked while products still reference it. */
export async function deleteCategory(formData: FormData) {
  await requireAdmin();
  const slug = String(formData.get("slug") ?? "");
  if (!slug) return;

  const inUse = await countProductsInCategory(slug);
  if (inUse > 0) {
    redirect(`/admin/categories?error=inuse&count=${inUse}`);
  }

  const { error } = await db().from("categories").delete().eq("slug", slug);
  if (error) throw new Error(error.message);

  revalidatePublic();
  revalidatePath("/admin/categories");
  redirect("/admin/categories?deleted=1");
}

/** Move a category up or down in the ordering (swaps sort_order). */
export async function moveCategory(formData: FormData) {
  await requireAdmin();
  const slug = String(formData.get("slug") ?? "");
  const dir = String(formData.get("dir") ?? "");
  if (!slug || (dir !== "up" && dir !== "down")) return;

  const { data } = await db()
    .from("categories")
    .select("slug,sort_order")
    .order("sort_order", { ascending: true });
  if (!data) return;

  const idx = data.findIndex((c) => c.slug === slug);
  const swapIdx = dir === "up" ? idx - 1 : idx + 1;
  if (idx < 0 || swapIdx < 0 || swapIdx >= data.length) return;

  const a = data[idx];
  const b = data[swapIdx];
  await db().from("categories").update({ sort_order: b.sort_order }).eq("slug", a.slug);
  await db().from("categories").update({ sort_order: a.sort_order }).eq("slug", b.slug);

  revalidatePublic();
  revalidatePath("/admin/categories");
}
