import { notFound } from "next/navigation";
import CategoryForm from "../CategoryForm";
import { getCategoryRow, type AdminCategoryRow } from "@/lib/admin/categories";

export const dynamic = "force-dynamic";

const EMPTY: AdminCategoryRow = {
  slug: "", name_en: "", name_lt: "", image: "",
  sort_order: 0, show_on_home: false, show_in_nav: true, published: true,
};

export default async function CategoryEditorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const isNewRecord = slug === "new";

  let category = EMPTY;
  if (!isNewRecord) {
    const row = await getCategoryRow(slug);
    if (!row) notFound();
    category = row;
  }

  return (
    <>
      <h1 className="adm-h1">
        {isNewRecord ? "Nauja kategorija" : category.name_lt || category.name_en || category.slug}
      </h1>
      <p className="adm-sub">
        {isNewRecord ? "Pridėkite naują kategoriją." : `Redaguojama: ${category.slug}`}
      </p>
      <CategoryForm category={category} isNewRecord={isNewRecord} />
    </>
  );
}
