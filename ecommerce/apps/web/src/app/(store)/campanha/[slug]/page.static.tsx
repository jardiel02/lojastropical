import { notFound } from "next/navigation";
import { StaticListing } from "@/components/products/static-listing";
import { listingProducts } from "@/lib/listing-products";
import { getCampaign } from "@/modules/campaigns";
import { catalog } from "@/modules/catalog";

export { generateMetadata, generateStaticParams } from "./page.server";
export const dynamicParams = false;

export default async function CampaignPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const campaign = getCampaign(slug);
  if (!campaign) notFound();
  const [products, colorHex] = await Promise.all([catalog.listProducts(), catalog.getColorHex()]);
  return (
    <StaticListing
      title={campaign.title}
      eyebrow="Campanha"
      action={`/campanha/${slug}`}
      products={listingProducts(products.filter((p) => p.erpCode && campaign.erpCodes.includes(p.erpCode)))}
      colorHex={colorHex}
      intro={<p className="mt-1 text-muted-foreground">{campaign.description}</p>}
    />
  );
}
