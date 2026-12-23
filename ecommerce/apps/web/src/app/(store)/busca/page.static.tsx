import type { Metadata } from "next";
import { StaticListing } from "@/components/products/static-listing";
import { listingProducts } from "@/lib/listing-products";
import { catalog } from "@/modules/catalog";

export const metadata: Metadata = { title: "Todos os produtos", alternates: { canonical: "/busca" } };

export default async function SearchPage() {
  const [products, colorHex] = await Promise.all([catalog.listProducts(), catalog.getColorHex()]);
  return <StaticListing title="Todos os produtos" eyebrow="Catálogo" action="/busca" products={listingProducts(products)} colorHex={colorHex} />;
}
