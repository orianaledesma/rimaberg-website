"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { upsertCategory } from "../../category-actions";
import { uploadImage } from "../../product-actions";
import { PendingOverlay } from "../PendingOverlay";
import type { AdminCategoryRow } from "@/lib/admin/categories";

export default function CategoryForm({
  category,
  isNewRecord,
}: {
  category: AdminCategoryRow;
  isNewRecord: boolean;
}) {
  const [slugValue, setSlugValue] = useState<string>(category.slug);
  const [image, setImage] = useState<string>(category.image);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function onFile(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.set("file", files[0]);
      fd.set("productId", `category-${slugValue || "unsorted"}`);
      const res = await uploadImage(fd);
      if ("error" in res) setError(res.error);
      else setImage(res.url);
    } finally {
      setUploading(false);
    }
  }

  return (
    <form
      action={(fd) => {
        fd.set("image", image);
        startTransition(() => {
          upsertCategory(fd);
        });
      }}
    >
      <input type="hidden" name="isNewRecord" value={isNewRecord ? "1" : "0"} />
      <input type="hidden" name="sort_order" value={category.sort_order} />

      <PendingOverlay
        show={isPending || uploading}
        label={uploading ? "Uploading… · Įkeliama…" : "Saving… · Išsaugoma…"}
      />

      {error && <div className="adm-notice error">{error}</div>}

      {/* ── Slug + names ─────────────────────────────────────── */}
      <div className="adm-card" style={{ marginBottom: 20 }}>
        <div className="adm-field">
          <label>Nuoroda / slug {isNewRecord ? "" : "(atsargiai — pakeitus keičiasi filtro adresas)"}</label>
          <input
            className="adm-input"
            name="slug"
            value={slugValue}
            onChange={(e) => setSlugValue(e.target.value)}
            placeholder="pvz. bracelets"
          />
        </div>
        <div className="adm-row2">
          <div className="adm-field">
            <label>Pavadinimas · LT</label>
            <input className="adm-input" name="name_lt" defaultValue={category.name_lt} placeholder="Apyrankės" />
          </div>
          <div className="adm-field">
            <label>Pavadinimas · EN</label>
            <input className="adm-input" name="name_en" defaultValue={category.name_en} placeholder="Bracelets" />
          </div>
        </div>
      </div>

      {/* ── Home tile image ──────────────────────────────────── */}
      <div className="adm-card" style={{ marginBottom: 20 }}>
        <label style={{ fontSize: 12, letterSpacing: "0.04em", textTransform: "uppercase", opacity: 0.6 }}>
          Pagrindinio puslapio nuotrauka
        </label>
        <div className="adm-imgrid" style={{ margin: "14px 0" }}>
          {image ? (
            <div className="adm-imgcell primary">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image} alt="" />
              <div className="adm-imgbar">
                <button type="button" className="adm-iconbtn" onClick={() => setImage("")} aria-label="Pašalinti">✕</button>
              </div>
            </div>
          ) : (
            <p style={{ fontSize: 12, opacity: 0.5 }}>
              Be nuotraukos — bus rodoma pirmoji šios kategorijos dirbinio nuotrauka.
            </p>
          )}
        </div>
        <label className="adm-btn adm-btn-ghost adm-btn-sm" style={{ cursor: "pointer" }}>
          {uploading ? "Įkeliama…" : image ? "Pakeisti nuotrauką" : "+ Pridėti nuotrauką"}
          <input
            type="file"
            accept="image/*"
            hidden
            disabled={uploading}
            onChange={(e) => onFile(e.target.files)}
          />
        </label>
      </div>

      {/* ── Visibility flags ─────────────────────────────────── */}
      <div className="adm-card" style={{ marginBottom: 20, display: "flex", flexDirection: "column", gap: 16 }}>
        <label style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
          <input type="checkbox" name="published" defaultChecked={category.published} style={{ marginTop: 3 }} />
          <span>
            <strong>Paskelbta · Published</strong>
            <span style={{ display: "block", fontSize: 12, opacity: 0.55 }}>Matoma svetainėje. · Visible on the site.</span>
          </span>
        </label>
        <label style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
          <input type="checkbox" name="show_in_nav" defaultChecked={category.show_in_nav} style={{ marginTop: 3 }} />
          <span>
            <strong>Rodyti filtre / kataloge · Show in catalogue filter</strong>
            <span style={{ display: "block", fontSize: 12, opacity: 0.55 }}>Atsiranda kategorijų juostoje. · Appears in the category nav.</span>
          </span>
        </label>
        <label style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
          <input type="checkbox" name="show_on_home" defaultChecked={category.show_on_home} style={{ marginTop: 3 }} />
          <span>
            <strong>Kategorija pagrindiniame puslapyje · Category on main page</strong>
            <span style={{ display: "block", fontSize: 12, opacity: 0.55 }}>Rodoma kaip blokas pradžios ekrane. · Shown as a tile in the main view.</span>
          </span>
        </label>
      </div>

      <div className="adm-toolbar">
        <button type="submit" className="adm-btn" disabled={isPending || uploading}>
          {isPending ? "Išsaugoma…" : "Išsaugoti"}
        </button>
        <Link href="/admin/categories" className="adm-btn adm-btn-ghost">Atšaukti</Link>
      </div>
    </form>
  );
}
