import Link from "next/link";
import { listCategories } from "@/lib/admin/categories";
import { moveCategory } from "../../category-actions";
import DeleteCategoryButton from "./DeleteCategoryButton";
import SavedBanner from "../SavedBanner";
import { FormPendingOverlay } from "../PendingOverlay";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; deleted?: string; error?: string; count?: string }>;
}) {
  const { saved, deleted, error, count } = await searchParams;
  const categories = await listCategories();

  return (
    <>
      <div className="adm-toolbar">
        <h1 className="adm-h1" style={{ marginBottom: 0 }}>Kategorijos</h1>
        <span className="adm-spacer" />
        <Link href="/admin/categories/new" className="adm-btn">+ Nauja kategorija</Link>
      </div>

      {(saved || deleted) && <SavedBanner action={deleted ? "deleted" : "saved"} />}
      {error === "inuse" && (
        <div className="adm-notice error" role="alert">
          Negalima ištrinti — šiai kategorijai priskirta {count ?? "keletas"} dirbinių.
          Pirma perkelkite juos į kitą kategoriją.
        </div>
      )}

      {categories.length === 0 ? (
        <div className="adm-card">
          Kategorijų dar nėra. Paleiskite <code>supabase/add-categories.sql</code> arba sukurkite pirmą.
        </div>
      ) : (
        <table className="adm-table">
          <thead>
            <tr>
              <th style={{ width: 56 }}></th>
              <th>Pavadinimas</th>
              <th>Matomumas</th>
              <th style={{ width: 90 }}>Eiliškumas</th>
              <th style={{ width: 120 }}></th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c, i) => (
              <tr key={c.slug}>
                <td>
                  {c.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="adm-thumb" src={c.image} alt="" />
                  ) : (
                    <div className="adm-thumb" />
                  )}
                </td>
                <td>
                  <Link href={`/admin/categories/${c.slug}`} style={{ color: "var(--adm-accent)" }}>
                    {c.name_lt || c.name_en || c.slug}
                  </Link>
                  <div style={{ fontSize: 12, opacity: 0.5 }}>{c.slug}</div>
                </td>
                <td>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <span className={`adm-tag ${c.published ? "live" : "draft"}`}>
                      {c.published ? "Paskelbta" : "Juodraštis"}
                    </span>
                    {c.show_on_home && <span className="adm-tag live">Pagrindiniame</span>}
                    {!c.show_in_nav && <span className="adm-tag draft">Ne filtre</span>}
                  </div>
                </td>
                <td>
                  <div style={{ display: "flex", gap: 4 }}>
                    <form action={moveCategory}>
                      <FormPendingOverlay label="Reordering… · Pertvarkoma…" />
                      <input type="hidden" name="slug" value={c.slug} />
                      <input type="hidden" name="dir" value="up" />
                      <button className="adm-iconbtn" type="submit" disabled={i === 0} aria-label="Kelti aukštyn">↑</button>
                    </form>
                    <form action={moveCategory}>
                      <FormPendingOverlay label="Reordering… · Pertvarkoma…" />
                      <input type="hidden" name="slug" value={c.slug} />
                      <input type="hidden" name="dir" value="down" />
                      <button className="adm-iconbtn" type="submit" disabled={i === categories.length - 1} aria-label="Nuleisti žemyn">↓</button>
                    </form>
                  </div>
                </td>
                <td>
                  <div style={{ display: "flex", gap: 8 }}>
                    <Link href={`/admin/categories/${c.slug}`} className="adm-btn adm-btn-ghost adm-btn-sm">Redaguoti</Link>
                    <DeleteCategoryButton slug={c.slug} name={c.name_lt || c.name_en || c.slug} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
