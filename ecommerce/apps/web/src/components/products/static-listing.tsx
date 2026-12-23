"use client";

import { Suspense, useEffect, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import type { Product } from "@lojas-tropical/shared";
import { SITE } from "@/lib/site";
import { parseSearchParams } from "@/modules/catalog/query";
import { searchProducts } from "@/modules/catalog/search";
import { ListingView, type ListingSearchParams, type ListingViewProps } from "./listing-view";

type Props = Pick<ListingViewProps, "title" | "eyebrow" | "action" | "showBrandFilter" | "intro" | "colorHex"> & {
  /** Produtos desta página, antes dos filtros da URL. */
  products: Product[];
  subgroups?: { name: string; pattern: string }[];
};

/**
 * Lista de produtos da loja pronta: o HTML já sai com os produtos da página (bom para o Google)
 * e os filtros da URL (?q=, ?marca=, ?sub=...) são aplicados no navegador, com as mesmas regras do servidor.
 */
export function StaticListing(props: Props) {
  return (
    <Suspense
      fallback={
        <div>
          {/* Com filtro na URL, esconde a lista completa até o navegador filtrar (sem piscar) */}
          <script dangerouslySetInnerHTML={{ __html: "if(location.search)document.currentScript.parentNode.style.visibility='hidden'" }} />
          <Listing {...props} searchParams={NO_PARAMS} />
        </div>
      }
    >
      <FilteredListing {...props} />
    </Suspense>
  );
}

const NO_PARAMS: ListingSearchParams = {};

function FilteredListing(props: Props) {
  const params = useSearchParams();
  const searchParams = useMemo(() => {
    const out: ListingSearchParams = {};
    for (const key of new Set(params.keys())) out[key] = params.getAll(key);
    return out;
  }, [params]);
  // A chave recria o formulário de filtros quando a URL muda
  return <Listing key={params.toString()} {...props} searchParams={searchParams} setTitle />;
}

function Listing({ products, subgroups = [], title, action, searchParams, setTitle = false, ...view }: Props & { searchParams: ListingSearchParams; setTitle?: boolean }) {
  const query = parseSearchParams(searchParams);
  const subgroup = subgroups.find((g) => g.name === query.subgroup);
  if (!subgroup) query.subgroup = undefined;
  // Fora da busca o texto não filtra o título; na busca ele vira "Resultados para"
  const isSearch = action === "/busca" && Boolean(query.text);
  const heading = isSearch ? `Resultados para “${query.text}”` : subgroup ? `${title}: ${subgroup.name}` : title;
  const pageTitle = isSearch ? `Busca: ${query.text}` : heading;
  useEffect(() => {
    if (setTitle) document.title = `${pageTitle} | ${SITE.name}`;
  }, [setTitle, pageTitle]);

  return (
    <ListingView
      {...view}
      title={heading}
      eyebrow={isSearch ? "Busca" : view.eyebrow}
      crumbs={isSearch ? [{ name: "Busca" }] : subgroup ? [{ name: title, href: action }, { name: subgroup.name }] : [{ name: title }]}
      action={action}
      query={query}
      searchParams={searchParams}
      subgroups={subgroups.map((g) => g.name)}
      result={searchProducts(products, query, subgroup?.pattern)}
    />
  );
}
