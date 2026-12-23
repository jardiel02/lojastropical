import { notFound } from "next/navigation";
import { StaticListing } from "@/components/products/static-listing";
import { listingProducts } from "@/lib/listing-products";
import { navCategories } from "@/lib/nav";
import { catalog } from "@/modules/catalog";

export { generateMetadata, generateStaticParams } from "./page.server";
export const dynamicParams = false;

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [category, products, colorHex, nav] = await Promise.all([catalog.getCategory(slug), catalog.listProducts(), catalog.getColorHex(), navCategories()]);
  if (!category) notFound();
  const visible = nav.find((c) => c.slug === slug)?.subgroups ?? [];
  return (
    <StaticListing
      title={category.name}
      eyebrow="Departamento"
      action={`/departamento/${slug}`}
      products={listingProducts(products.filter((p) => p.category === category.name))}
      subgroups={category.subgroups.filter((g) => visible.includes(g.name))}
      colorHex={colorHex}
    />
  );
}
