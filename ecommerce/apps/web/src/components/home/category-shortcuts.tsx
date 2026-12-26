import Image from "next/image";
import Link from "next/link";
import type React from "react";

export type CategoryShortcut = { slug: string; name: string; image: string };

/** Faixa "Navegue por categorias": um quadro com a foto de um produto para cada departamento. */
export function CategoryShortcuts({ items }: { items: CategoryShortcut[] }) {
  return (
    <ul style={{ "--n": items.length } as React.CSSProperties} className="flex snap-x gap-3 overflow-x-auto pb-2  min-[861px]:grid min-[861px]:grid-cols-[repeat(var(--n),minmax(0,1fr))] min-[861px]:gap-4 min-[861px]:overflow-visible">
      {items.map((c) => (
        <li key={c.slug} className="w-[140px] shrink-0 snap-start min-[861px]:w-auto">
          <Link href={`/departamento/${c.slug}`} className="group flex flex-col items-center gap-2.5 text-center" aria-label={`Ver ${c.name}`}>
            <span className="flex aspect-square w-full items-center justify-center rounded-[var(--radius)] border border-line bg-white p-2.5 transition-[transform,box-shadow,border-color] group-hover:-translate-y-0.5 group-hover:border-brand group-hover:shadow-[0_10px_24px_rgb(156_10_16/.14)] motion-reduce:transition-none">
              <Image src={`/img/${c.image}`} alt="" width={240} height={240} className="h-full w-full object-contain" />
            </span>
            <span className="whitespace-nowrap text-[15px] font-semibold text-muted-foreground group-hover:text-brand-text">{c.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
