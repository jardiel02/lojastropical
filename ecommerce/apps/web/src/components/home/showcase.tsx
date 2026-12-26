"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { CardProduct } from "@/lib/card";
import { ProductCard } from "@/components/products/product-card";
import { cn } from "@/lib/utils";

export type ShowcaseTab = { name: string; href: string; products: CardProduct[] };
export type ShowcaseData = {
  id: string;
  eyebrow: string;
  title: string;
  coverTitle: string;
  /** Foto da capa (arquivo em /img). */
  cover: string;
  /** Cor da faixa do título na capa. */
  color: string;
  tabs: ShowcaseTab[];
};

/** Vitrine da página inicial: capa do departamento à esquerda, abas e produtos rolando para o lado. */
export function Showcase({ data }: { data: ShowcaseData }) {
  const [active, setActive] = useState(0);
  const rowRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const tab = data.tabs[active]!;

  const update = useCallback(() => {
    const row = rowRef.current;
    if (!row) return;
    setCanPrev(row.scrollLeft > 4);
    setCanNext(row.scrollLeft < row.scrollWidth - row.clientWidth - 4);
  }, []);

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    row.scrollTo({ left: 0 });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(row);
    return () => ro.disconnect();
  }, [active, update]);

  const page = (dir: 1 | -1) => {
    const row = rowRef.current;
    const first = row?.firstElementChild as HTMLElement | null;
    if (!row || !first) return;
    const step = first.getBoundingClientRect().width + parseFloat(getComputedStyle(row).columnGap || "0");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollBy({ left: dir * step * Math.max(1, Math.floor(row.clientWidth / step)), behavior: reduce ? "instant" : "smooth" });
  };

  const arrow =
    "absolute top-[119px] z-[2] grid size-10 -translate-y-1/2 place-items-center rounded-full border border-line bg-surface text-price shadow-[0_2px_8px_rgb(0_0_0/.15)] hover:enabled:border-brand hover:enabled:bg-brand hover:enabled:text-white disabled:opacity-30 max-[860px]:hidden";
  const headingId = `vitrine-${data.id}`;

  return (
    <section className="py-8" aria-labelledby={headingId}>
      <div className="wrap">
        <span className="text-[15px] text-muted-foreground">{data.eyebrow}</span>
        <h2 id={headingId} className="text-[clamp(24px,3vw,32px)]">
          {data.title}
        </h2>
        <div role="tablist" aria-label={`Escolha em ${data.coverTitle}`} className="no-scrollbar mt-3 mb-5 flex gap-2.5 overflow-x-auto">
          {data.tabs.map((t, i) => (
            <button
              key={t.name}
              type="button"
              role="tab"
              aria-selected={i === active}
              onClick={() => setActive(i)}
              className={cn(
                "shrink-0 rounded-[8px] border px-4 py-1 text-[15px] font-semibold transition-colors",
                i === active ? "border-brand bg-brand text-white" : "border-brand/60 bg-surface text-brand-text hover:bg-brand/10",
              )}
            >
              {t.name}
            </button>
          ))}
        </div>

        <div className="grid gap-5 min-[861px]:grid-cols-[minmax(0,330px)_minmax(0,1fr)] min-[861px]:gap-7">
          <Link
            href={tab.href}
            className="relative block h-48 overflow-hidden rounded-[22px] bg-white min-[861px]:h-auto min-[861px]:min-h-[440px]"
            aria-label={`Ver ${tab.name} em ${data.coverTitle}`}
          >
            <Image src={`/img/${data.cover}`} alt="" fill sizes="(max-width: 860px) 100vw, 330px" className="object-cover object-[50%_72%] min-[861px]:object-bottom" />
            <span
              className="absolute inset-x-0 top-0 flex h-[34%] items-start justify-center pt-[6%] [clip-path:ellipse(85%_100%_at_50%_0)] min-[861px]:h-[26%]"
              style={{ background: data.color }}
            >
              <b className="font-display text-[clamp(26px,3vw,36px)] text-white">{data.coverTitle}</b>
            </span>
          </Link>

          <div className="relative min-w-0" role="tabpanel" aria-label={tab.name}>
            <div
              ref={rowRef}
              onScroll={update}
              className="no-scrollbar grid auto-cols-[46%] grid-flow-col gap-3 overflow-x-auto overscroll-x-contain px-0.5 py-1 snap-x snap-mandatory min-[481px]:auto-cols-[230px] min-[481px]:gap-[18px] [&>*]:snap-start"
            >
              {tab.products.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
              <Link
                href={tab.href}
                className="flex flex-col items-center justify-center gap-1.5 rounded-[var(--radius)] border-2 border-dashed border-line bg-surface p-4 text-center font-bold hover:border-brand"
              >
                Ver todos
                <span className="text-brand-text">{tab.name} →</span>
              </Link>
            </div>
            <button type="button" className={`${arrow} -left-3`} onClick={() => page(-1)} disabled={!canPrev} aria-label="Produtos anteriores">
              <ChevronLeft aria-hidden className="size-5" />
            </button>
            <button type="button" className={`${arrow} -right-3`} onClick={() => page(1)} disabled={!canNext} aria-label="Próximos produtos">
              <ChevronRight aria-hidden className="size-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
