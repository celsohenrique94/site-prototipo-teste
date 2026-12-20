"use client";

import Link from "next/link";
import { ArrowUpRightIcon, WhatsappLogoIcon } from "@phosphor-icons/react";
import {
  CHAMADA_FINAL,
  CHAMADA_ORCAMENTO,
  montarLinkWhatsApp,
  type ChamadaFinal,
} from "@/content/site";
import { registrarEvento } from "@/lib/rastreamento";
import { classeBotao } from "@/components/ui/Botao";
import { MarcaPrisma } from "@/components/ui/MarcaPrisma";

interface PropriedadesSecaoCtaFinal {
  chamada?: ChamadaFinal;
  assuntoWhatsApp?: string;
  origemRastreamento: string;
}

export function SecaoCtaFinal({
  chamada = CHAMADA_FINAL,
  assuntoWhatsApp,
  origemRastreamento,
}: PropriedadesSecaoCtaFinal) {
  return (
    <section className="max-w-7xl mx-auto px-4 py-12 sm:px-6 md:py-16 lg:px-8">
      <div className="chanfro-quadrat relative overflow-hidden flex flex-col items-start justify-between gap-7 p-7 bg-tinta border-l-4 border-l-cobalto sm:p-10 lg:flex-row lg:items-center lg:p-12">
        <MarcaPrisma
          corPrincipal="#1D277A"
          corBarra="#2B389E"
          className="pointer-events-none absolute -right-12 -bottom-10 w-[300px] opacity-25 select-none"
        />

        <div className="relative z-10 max-w-2xl">
          <h2 className="titulo2 text-white">{chamada.titulo}</h2>
          <p className="mt-3 corpoDestaque text-azulGelo">
            {chamada.descricao}
          </p>
        </div>

        <div className="relative z-10 flex flex-col gap-3 w-full shrink-0 sm:flex-row sm:w-auto">
          <a
            href={montarLinkWhatsApp(assuntoWhatsApp)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              registrarEvento("whatsapp_click", {
                location: origemRastreamento,
                service: assuntoWhatsApp ?? "geral",
              })
            }
            className={classeBotao({
              variante: "whatsapp",
              tamanho: "lg",
              className: "w-full sm:w-auto",
            })}
          >
            <WhatsappLogoIcon size={20} weight="fill" aria-hidden="true" />
            <span>{CHAMADA_ORCAMENTO.rotuloBotao}</span>
            <ArrowUpRightIcon size={18} weight="bold" aria-hidden="true" />
          </a>

          <Link
            href="/contato"
            className={classeBotao({
              variante: "contornoClaro",
              tamanho: "lg",
              className: "w-full sm:w-auto",
            })}
          >
            <span>Ver canais de contato</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
