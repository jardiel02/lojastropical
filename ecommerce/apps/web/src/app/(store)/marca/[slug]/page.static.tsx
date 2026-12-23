import { notFound } from "next/navigation";
import { slugify } from "@lojas-tropical/shared";
import { StaticListing } from "@/components/products/static-listing";
import { listingProducts } from "@/lib/listing-products";
import { catalog } from "@/modules/catalog";

export { generateMetadata, generateStaticParams } from "./page.server";
export const dynamicParams = false;

export default async function BrandPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [brand, products, colorHex] = await Promise.all([catalog.getBrand(slug), catalog.listProducts(), catalog.getColorHex()]);
  if (!brand) notFound();
  return (
    <StaticListing
      title={`Produtos ${brand.name}`}
      eyebrow="Marca"
      action={`/marca/${slug}`}
      products={listingProducts(products.filter((p) => slugify(p.brand) === slug))}
      showBrandFilter={false}
      colorHex={colorHex}
    />
  );
}
