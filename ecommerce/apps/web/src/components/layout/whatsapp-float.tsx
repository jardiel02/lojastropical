import { MessageCircle } from "lucide-react";
import { wa } from "@/lib/site";

export function WhatsAppFloat() {
  return (
    <a
      href={wa("Olá! Vim pelo site.")}
      target="_blank"
      rel="noopener"
      aria-label="Conversar no WhatsApp"
      className="group fixed right-[calc(18px+env(safe-area-inset-right))] bottom-[calc(18px+env(safe-area-inset-bottom))] z-20 grid size-[50px] place-items-center rounded-full bg-whatsapp text-whatsapp-foreground shadow-[0_6px_18px_rgb(0_0_0/.25)] min-[861px]:size-[58px]"
    >
      {/* Mascote do sol, igual ao do site anterior */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/img/mascote-sol.png"
        alt=""
        width={256}
        height={253}
        className="pointer-events-none absolute -top-6 -left-5 h-auto w-[38px] max-w-none origin-[50%_90%] animate-[sol-balanca_3s_ease-in-out_infinite] drop-shadow-[0_2px_4px_rgb(0_0_0/.25)] motion-reduce:animate-none min-[561px]:-top-[34px] min-[561px]:-left-[26px] min-[561px]:w-[52px]"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-[calc(100%+12px)] hidden -translate-y-1/2 rounded-[14px] bg-white px-3 py-2 text-sm font-semibold whitespace-nowrap text-[#222] opacity-0 shadow-[0_4px_14px_rgb(0_0_0/.18)] transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 min-[561px]:block"
      >
        Oi! Fale com a gente 😊
      </span>
      <MessageCircle aria-hidden className="size-[30px]" strokeWidth={2.2} />
    </a>
  );
}
