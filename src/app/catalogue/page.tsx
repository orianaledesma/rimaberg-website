import { getLocale, getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import type { Locale } from "@/i18n/locales";
import Header from "@/components/layout/Header";
import CategoryNav from "@/components/layout/CategoryNav";
import Footer from "@/components/layout/Footer";
import Reveal from "@/components/ui/Reveal";
import FeaturedCarousel, { type CarouselItem } from "@/components/catalogue/FeaturedCarousel";
import ProductTileGrid from "@/components/catalogue/ProductTileGrid";
import CategoryGrid from "@/components/catalogue/CategoryGrid";
import {
  getAllProducts,
  getByCategory,
  getNew,
  getFeatured,
  getNavCategories,
  getCategoryBySlug,
  type Product,
} from "@/data/catalogue";
import { blurFor } from "@/data/blur";

export const metadata: Metadata = { title: "Catalogue" };
// Re-read from the DB at most every few minutes; admin edits also call
// revalidatePath("/catalogue") for an immediate refresh.
export const revalidate = 300;

async function resolveItems(category: string, validSlugs: Set<string>): Promise<Product[]> {
  if (category === "new") return getNew();
  if (validSlugs.has(category)) return getByCategory(category);
  return getAllProducts();
}

export default async function CataloguePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category = "all" } = await searchParams;
  const t = await getTranslations("catalogue");
  const tCat = await getTranslations("categories");
  const locale = (await getLocale()) as Locale;

  const navCategories = await getNavCategories();
  const validSlugs = new Set(navCategories.map((c) => c.slug));
  const items = await resolveItems(category, validSlugs);
  const isAll = category === "all";
  const activeCat = category === "new" ? undefined : await getCategoryBySlug(category);
  const heading = isAll
    ? t("allTitle")
    : category === "new"
      ? tCat("whatsNew")
      : (activeCat?.name[locale] || activeCat?.name.en || category);

  // Curated strip, tied to the active category nav: on "all" it highlights the
  // featured set; on a category it highlights that category's featured pieces,
  // falling back to all pieces in scope so the strip always mirrors the grid.
  const carouselSource = await (async () => {
    if (isAll) {
      const featured = await getFeatured();
      return featured.length > 1 ? featured : (await getAllProducts()).slice(0, 8);
    }
    const featuredInCategory = items.filter((p) => p.featured);
    return featuredInCategory.length > 0 ? featuredInCategory : items;
  })();
  const carouselItems: CarouselItem[] = carouselSource.map((p) => ({
    id: p.id,
    name: p.name[locale],
    image: p.images[0],
    blurDataURL: blurFor(p.images[0]),
  }));

  return (
    <div className="rb-screen" data-hover="reveal">
        <Header />
        <CategoryNav active={isAll ? "all" : category} />

        {/* Heading */}
        <section style={{ padding: "clamp(40px, 6vw, 64px) clamp(20px, 5vw, 64px) 32px" }}>
          <Reveal>
            <h1
              style={{
                fontSize: "clamp(40px, 7vw, 64px)",
                fontWeight: 200,
                marginTop: 16,
                letterSpacing: "-0.02em",
                lineHeight: 1,
                display: "flex",
                alignItems: "baseline",
                gap: 14,
                flexWrap: "wrap",
              }}
            >
              {heading}
              <span className="rb-mono" style={{ fontSize: 12, opacity: 0.4, letterSpacing: "0.04em", fontWeight: 400 }}>
                {t("pieces", { count: items.length })}
              </span>
            </h1>
          </Reveal>
        </section>

        {/* On the "all" view: every category up top, then the loose pieces below */}
        {isAll && navCategories.length > 0 && (
          <section style={{ padding: "0 clamp(20px, 5vw, 64px) 8px" }}>
            <Reveal style={{ marginBottom: 24 }}>
              <h2 style={{ fontSize: "clamp(20px, 3vw, 28px)", fontWeight: 200, letterSpacing: "-0.01em" }}>
                {t("categoriesTitle")}
              </h2>
            </Reveal>
            <Reveal delay={80}>
              <CategoryGrid categories={navCategories} />
            </Reveal>
          </section>
        )}

        {/* Curated horizontal carousel — swipeable on mobile */}
        {carouselItems.length > 0 && (
          <section style={{ padding: "8px clamp(20px, 5vw, 64px) 64px" }}>
            <Reveal delay={120}>
              <FeaturedCarousel
                items={carouselItems}
                viewMoreLabel={t("viewMore")}
                ariaLabel={t("featuredTitle")}
              />
            </Reveal>
          </section>
        )}

        {/* Product tile grid — labelled tiles, three-up / two-up on mobile */}
        <section style={{ padding: "16px clamp(20px, 5vw, 64px) 96px" }}>
          {items.length === 0 ? (
            <p style={{ opacity: 0.6, fontSize: 14, padding: "48px 0" }}>{t("empty")}</p>
          ) : (
            <Reveal>
              <ProductTileGrid products={items} />
            </Reveal>
          )}
        </section>

        <Footer />
    </div>
  );
}
