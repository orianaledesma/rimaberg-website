"use client";

import { deleteCategory } from "../../category-actions";
import { FormPendingOverlay } from "../PendingOverlay";

/** Delete a category with a confirm() guard. */
export default function DeleteCategoryButton({ slug, name }: { slug: string; name: string }) {
  return (
    <form
      action={deleteCategory}
      onSubmit={(e) => {
        if (!confirm(`Ištrinti kategoriją „${name}"? Šio veiksmo nebus galima atšaukti.`)) e.preventDefault();
      }}
    >
      <FormPendingOverlay label="Deleting… · Trinama…" />
      <input type="hidden" name="slug" value={slug} />
      <button className="adm-btn adm-btn-danger adm-btn-sm" type="submit">Delete</button>
    </form>
  );
}
