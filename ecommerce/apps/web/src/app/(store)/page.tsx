import { BannerCarousel } from "@/components/home/banner-carousel";
import { BrandGrid } from "@/components/home/brand-grid";
import { CategoryShortcuts } from "@/components/home/category-shortcuts";
import { Showcase, type ShowcaseData } from "@/components/home/showcase";
import { InstagramStrip } from "@/components/home/instagram-strip";
import { SocialLinks } from "@/components/home/social-links";
import { StoreList } from "@/components/home/store-list";
import { PromotionalBar } from "@/components/layout/promotional-bar";
import { SectionHeading } from "@/components/layout/section-heading";
import { CategoryRow } from "@/components/products/category-row";
import { toCardProduct } from "@/lib/card";
import { BANNERS } from "@/modules/campaigns";
import { catalog } from "@/modules/catalog";
import { getInstagramFeed } from "@/modules/instagram";
import { isOutOfStock } from "@lojas-tropical/shared";

export const revalidate = 3600;

const PER_ROW = 10; // mesmo número de produtos por linha do site original

// Foto de cada departamento na faixa "Navegue por categorias" (sem foto aqui, usa a capa do 1º produto)
const CATEGORY_IMAGE: Record<string, string> = {
  "Guarda-roupas": "p5845-03-branco.jpg",
  Móveis: "pratika-4p.jpg",
  Eletrodomésticos: "p4824-02-branco.jpg",
  "Áudio e Vídeo": "p9005-1.jpg",
  Eletroportáteis: "p8840-01-branco.jpg",
  Ventilação: "p9615-01-branco.jpg",
  Bicicletas: "p1541-01-branco.jpg",
  Colchões: "p3364-01-branco.jpg",
  Estofados: "p6325-01-branco.jpg",
  Utilidades: "p8923-01-branco.jpg",
  Malas: "p9987-01-branco.jpg",
};

// Vitrines com abas. Capa: troque o arquivo em img/ (vitrine-*.jpg) quando houver a imagem própria.
type TabDef = { name: string; categories: string[]; match?: RegExp; brand?: string; search: string };
const SHOWCASES: (Omit<ShowcaseData, "tabs"> & { tabs: TabDef[] })[] = [
  {
    id: "moveis",
    eyebrow: "É pra renovar a casa",
    title: "Linha completa de Móveis",
    coverTitle: "Móveis",
    cover: "vitrine-moveis.jpg",
    color: "#c3101a",
    tabs: [
      { name: "Quarto", categories: ["Guarda-roupas", "Móveis"], match: /guarda|roupeiro|c[oô]moda|cabeceira|penteadeira|sapateira|ber[cç]o/i, search: "guarda-roupa" },
      { name: "Sala", categories: ["Móveis"], match: /rack|painel|home|estante|centro/i, search: "rack" },
      { name: "Cozinha", categories: ["Móveis"], match: /cozinha|arm[aá]rio|balc[aã]o|paneleiro|fruteira/i, search: "cozinha" },
      { name: "Escritório", categories: ["Móveis"], match: /computador|escrivaninha|escrit/i, search: "mesa" },
    ],
  },
  {
    id: "eletro",
    eyebrow: "Praticidade no dia a dia",
    title: "Eletrodomésticos para sua casa",
    coverTitle: "Eletrodomésticos",
    cover: "vitrine-eletrodomesticos.jpg",
    color: "#1f7a34",
    tabs: [
      { name: "Fogões", categories: ["Eletrodomésticos"], match: /fog[aã]o|cooktop/i, search: "fogão" },
      { name: "Geladeiras", categories: ["Eletrodomésticos"], match: /geladeira|refrigerador/i, search: "geladeira" },
      { name: "Lavadoras", categories: ["Eletrodomésticos"], match: /lavar|lavadora|tanquinho/i, search: "lavar" },
      { name: "Freezers", categories: ["Eletrodomésticos"], match: /freezer/i, search: "freezer" },
      { name: "Ar-condicionado", categories: ["Eletrodomésticos"], match: /condicionad/i, search: "ar condicionado" },
    ],
  },
  {
    id: "tv-audio",
    eyebrow: "Imagem e som excelentes!",
    title: "TVs e Áudio",
    coverTitle: "TV e Áudio",
    cover: "vitrine-tv-audio.jpg",
    color: "#c3101a",
    tabs: [
      { name: "Smart TVs", categories: ["Áudio e Vídeo"], match: /\btv\b/i, search: "tv" },
      { name: "Caixas de som", categories: ["Áudio e Vídeo"], match: /caixa/i, search: "caixa" },
    ],
  },
  {
    id: "celulares",
    eyebrow: "Tecnologia na palma da mão",
    title: "Smartphones",
    coverTitle: "Smartphones",
    cover: "vitrine-smartphones.jpg",
    color: "#c3101a",
    tabs: [
      { name: "Xiaomi", categories: ["Áudio e Vídeo"], match: /celular/i, brand: "Xiaomi", search: "celular" },
      { name: "Samsung", categories: ["Áudio e Vídeo"], match: /celular/i, brand: "Samsung", search: "celular" },
    ],
  },
  {
    id: "portateis",
    eyebrow: "Ajuda na cozinha",
    title: "Eletroportáteis",
    coverTitle: "Eletroportáteis",
    cover: "vitrine-eletroportateis.jpg",
    color: "#1f7a34",
    tabs: [
      { name: "Air fryer", categories: ["Eletroportáteis"], match: /fritadeira|air ?fryer/i, search: "fritadeira" },
      { name: "Liquidificadores", categories: ["Eletroportáteis"], match: /liquidificador/i, search: "liquidificador" },
      { name: "Batedeiras", categories: ["Eletroportáteis"], match: /batedeira/i, search: "batedeira" },
      { name: "Panelas elétricas", categories: ["Eletroportáteis"], match: /panela|arroz/i, search: "panela" },
      { name: "Sanduicheiras", categories: ["Eletroportáteis"], match: /sanduicheira|grill/i, search: "sanduicheira" },
    ],
  },
];

export default async function HomePage() {
  const [products, categories, brands, branches, hex, instagram] = await Promise.all([
    catalog.listProducts(),
    catalog.listCategories(),
    catalog.listBrands(),
    catalog.listBranches(),
    catalog.getColorHex(),
    getInstagramFeed(),
  ]);
  // Esgotados no fim de cada linha
  const ordered = [...products].sort((a, b) => Number(isOutOfStock(a)) - Number(isOutOfStock(b)));
  const featuredBrands = brands
    .filter((b) => b.featured)
    .map((b) => ({ ...b, count: products.filter((p) => p.brand === b.name).length }));

  const shortcuts = categories.flatMap((c) => {
    const first = ordered.find((p) => p.category === c.name);
    return first ? [{ slug: c.slug, name: c.name, image: CATEGORY_IMAGE[c.name] ?? first.images[0]! }] : [];
  });

  const showcases: ShowcaseData[] = SHOWCASES.map((sc) => ({
    ...sc,
    tabs: sc.tabs
      .map((t) => ({
        name: t.name,
        href: `/busca?q=${encodeURIComponent(t.search)}`,
        products: ordered
          .filter((p) => t.categories.includes(p.category) && (!t.match || t.match.test(p.name)) && (!t.brand || p.brand === t.brand))
          .slice(0, 12)
          .map((p) => toCardProduct(p, hex)),
      }))
      .filter((t) => t.products.length > 0),
  })).filter((sc) => sc.tabs.length > 0);

  return (
    <>
      <h1 className="sr-only">Lojas Tropical — móveis e eletrodomésticos</h1>
      <BannerCarousel banners={BANNERS} />
      <PromotionalBar />

      <section className="pt-9" aria-labelledby="titulo-categorias">
        <div className="wrap">
          <SectionHeading eyebrow="Departamentos" title="Navegue por categorias" id="titulo-categorias" />
          <CategoryShortcuts items={shortcuts} />
        </div>
      </section>

      {showcases.map((sc) => (
        <Showcase key={sc.id} data={sc} />
      ))}

      <section className="py-11" aria-labelledby="titulo-catalogo">
        <div className="wrap">
          <SectionHeading
            eyebrow="Catálogo"
            title="Nossos departamentos"
            id="titulo-catalogo"
            aside={<span className="text-sm text-muted-foreground">{products.length} produtos</span>}
          />
          <div className="grid grid-cols-[minmax(0,1fr)] gap-[26px] min-[481px]:gap-[34px]">
            {categories.map((c) => {
              const inCat = ordered.filter((p) => p.category === c.name);
              if (!inCat.length) return null;
              return (
                <CategoryRow
                  key={c.slug}
                  title={c.name}
                  href={`/departamento/${c.slug}`}
                  total={inCat.length}
                  products={inCat.slice(0, PER_ROW).map((p) => toCardProduct(p, hex))}
                />
              );
            })}
          </div>
        </div>
      </section>

      <section className="pt-2 pb-11" aria-labelledby="titulo-marcas">
        <div className="wrap">
          <SectionHeading eyebrow="Principais fornecedores" title="Navegue por marcas" id="titulo-marcas" />
          <BrandGrid brands={featuredBrands} />
        </div>
      </section>

      {instagram && <InstagramStrip feed={instagram} />}

      <section id="lojas" className="py-11" aria-labelledby="titulo-lojas">
        <div className="wrap">
          <SectionHeading eyebrow="Onde estamos" title="Nossas lojas" id="titulo-lojas" />
          <StoreList branches={branches} />
        </div>
      </section>

      <section id="redes" className="pb-11" aria-labelledby="titulo-redes">
        <div className="wrap">
          <SectionHeading eyebrow="Redes sociais" title="Siga a Tropical" id="titulo-redes" />
          <SocialLinks />
        </div>
      </section>
    </>
  );
}
