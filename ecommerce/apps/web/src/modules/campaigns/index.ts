/**
 * Campanhas e banners. Hoje ficam em código (mesmos do site original); na etapa 9
 * passam a ser cadastrados pelo painel administrativo (tabela promotions/banners).
 */
export type Banner = {
  id: string;
  label: string;
  href: string;
  desktop: { src: string; width: number; height: number };
  mobile: { src: string; width: number; height: number };
  alt: string;
  /** Texto do banner para leitores de tela e para o celular (no computador ele já está na arte). */
  heading: string;
  headingLines: { t: string; hl?: boolean }[][];
  theme: "dark" | "cream" | "light";
  /** true quando a arte do celular já traz o texto (aí ele não é repetido abaixo da foto). */
  mobileTextInArt?: boolean;
  text: string;
  cta: string;
};

export const BANNERS: Banner[] = [
  {
    id: "tv-e-audio",
    label: "TVs e áudio",
    href: "/departamento/audio-e-video",
    desktop: { src: "/img/banner-tv-e-audio-1920x480.jpg", width: 1920, height: 480 },
    mobile: { src: "/img/banner-tv-e-audio-mobile.jpg", width: 960, height: 543 },
    alt: "Smart TV Semp Roku de 43 polegadas, TV TCL QLED de 50 polegadas e caixas de som JBL Boombox e Aiwa Boombox sobre um palco com luzes de neon azuis",
    heading: "Tudo em entretenimento: confira as ofertas em TVs e áudio",
    headingLines: [[{ t: "TUDO EM " }, { t: "ENTRETENIMENTO", hl: true }]],
    theme: "dark",
    text: "Confira as ofertas em TVs e áudio.",
    cta: "Ver mais!",
    mobileTextInArt: true,
  },
  {
    id: "celulares",
    label: "Celulares",
    href: "/busca?q=celular",
    desktop: { src: "/img/banner-celulares-1920x480.jpg", width: 1920, height: 480 },
    mobile: { src: "/img/banner-celulares-mobile.jpg", width: 960, height: 543 },
    alt: "Celulares Xiaomi Redmi 17, Redmi Note 15, Samsung Galaxy A07 e Poco C71 sobre um pedestal iluminado com fumaça azul",
    heading: "Seu celular novo em até 12x",
    headingLines: [[{ t: "SEU CELULAR " }, { t: "NOVO", hl: true }], [{ t: "EM ATÉ 12X" }]],
    theme: "dark",
    text: "Celulares na Lojas Tropical",
    cta: "Eu quero!",
    mobileTextInArt: true,
  },
];

export type Campaign = { slug: string; title: string; description: string; erpCodes: string[] };

export const CAMPAIGNS: Campaign[] = [
  {
    slug: "mais-praticidade",
    title: "Mais praticidade",
    description: "Facilite sua rotina com a Lojas Tropical.",
    // Mesmos produtos do banner do site original (forno, liquidificador e ventilador)
    erpCodes: ["9874", "6596", "9737"],
  },
];

export const getCampaign = (slug: string) => CAMPAIGNS.find((c) => c.slug === slug) ?? null;
