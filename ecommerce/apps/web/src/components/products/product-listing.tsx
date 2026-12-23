import { catalog } from "@/modules/catalog";
import { ListingView, type ListingViewProps } from "./listing-view";

/** Página de lista de produtos (departamento, marca, campanha e busca) com filtros e paginação, montada no servidor. */
export async function ProductListing(props: Omit<ListingViewProps, "result" | "colorHex">) {
  const [result, colorHex] = await Promise.all([catalog.searchProducts(props.query), catalog.getColorHex()]);
  return <ListingView {...props} result={result} colorHex={colorHex} />;
}
