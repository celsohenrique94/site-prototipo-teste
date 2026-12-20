"use client";

import { ArrowUpRightIcon, WhatsappLogoIcon } from "@phosphor-icons/react";
import { montarLinkWhatsApp } from "@/content/site";
import { registrarEvento } from "@/lib/rastreamento";
import { classeBotao } from "@/components/ui/Botao";

export function BarraWhatsAppMobile() {
  return (
    <div
      role="region"
      aria-label="Atalho rápido de orçamento pelo WhatsApp"
      className="fixed inset-x-0 bottom-0 z-30 px-4 py-2.5 bg-white border-t-2 border-tinta md:hidden"
    >
      <a
        href={montarLinkWhatsApp()}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() =>
          registrarEvento("whatsapp_click", {
            location: "mobile_sticky_bar",
            service: "geral",
          })
        }
        className={classeBotao({
          variante: "whatsapp",
          tamanho: "sm",
          className: "w-full min-h-11",
        })}
      >
        <WhatsappLogoIcon size={18} weight="fill" aria-hidden="true" />
        <span>Pedir orçamento no WhatsApp</span>
        <ArrowUpRightIcon size={16} weight="bold" aria-hidden="true" />
      </a>
    </div>
  );
}
