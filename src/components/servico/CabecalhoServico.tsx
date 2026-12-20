import Image from "next/image";
import { WhatsappLogoIcon } from "@phosphor-icons/react";
import { CenaCabecalho } from "@/components/CenaCabecalho";
import { TrilhaNavegacao } from "@/components/TrilhaNavegacao";
import { CHAMADA_ORCAMENTO, montarLinkWhatsApp } from "@/content/site";
import {
  GRUPOS_SERVICOS,
  type RegistroServico,
} from "@/content/catalogo/servicos";
import { registrarEvento } from "@/lib/rastreamento";
import { Selo } from "@/components/ui/Selo";
import { classeBotao } from "@/components/ui/Botao";
import { cn } from "@/lib/estilos";
import { MarcaPrisma } from "@/components/ui/MarcaPrisma";

interface PropriedadesCabecalhoServico {
  servico: RegistroServico;
}

export function CabecalhoServico({ servico }: PropriedadesCabecalhoServico) {
  const linkWhatsAppServico = montarLinkWhatsApp(servico.titulo);
  const grupo = GRUPOS_SERVICOS.find((item) => item.id === servico.grupo);

  return (
    <section className="relative overflow-hidden bg-tinta text-white">
      {!servico.cena && (
        <MarcaPrisma
          corPrincipal="#1D277A"
          corBarra="#2B389E"
          className={cn(
            "pointer-events-none absolute select-none",
            servico.imagem
              ? "-left-16 -bottom-16 w-[360px] opacity-20"
              : "-right-12 top-1/2 w-[440px] -translate-y-1/2 opacity-25 lg:right-8 lg:opacity-60"
          )}
        />
      )}

      <div
        className={cn(
          "relative z-10 max-w-7xl mx-auto px-4 pt-8 sm:px-6 md:pt-10 lg:px-8",
          servico.cena ? "pb-3 lg:min-h-[520px] lg:pb-16" : "pb-12 md:pb-16"
        )}
      >
        <TrilhaNavegacao
          tom="escuro"
          itens={[
            { rotulo: "Início", caminho: "/" },
            { rotulo: "Serviços", caminho: "/servicos" },
            { rotulo: servico.titulo },
          ]}
        />

        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div
            className={
              servico.imagem || servico.cena ? "lg:col-span-6" : "lg:col-span-7"
            }
          >
            <Selo tom="escuro">{grupo?.titulo}</Selo>
            <h1 className="mt-3 titulo1 text-white">{servico.titulo}</h1>
            <p className="mt-4 corpoDestaque text-azulGelo">
              {servico.apresentacao}
            </p>

            <div className="flex flex-col gap-3 mt-7 sm:flex-row sm:items-center">
              <a
                href={linkWhatsAppServico}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  registrarEvento("whatsapp_click", {
                    location: "service_hero",
                    service: servico.slug,
                  })
                }
                className={classeBotao({
                  variante: "whatsapp",
                  tamanho: "lg",
                  className: "w-full sm:w-auto",
                })}
              >
                <WhatsappLogoIcon
                  size={20}
                  weight="fill"
                  aria-hidden="true"
                />
                <span>{CHAMADA_ORCAMENTO.rotuloBotao}</span>
              </a>
            </div>
          </div>

          {servico.imagem && (
            <div className="lg:col-span-6">
              <div className="chanfro-quadrat relative overflow-hidden aspect-[4/3]">
                <Image
                  src={servico.imagem.caminho}
                  alt={servico.imagem.textoAlternativo}
                  fill
                  preload
                  loading="eager"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-center"
                />
              </div>
            </div>
          )}
        </div>
      </div>
      {servico.cena && <CenaCabecalho id={servico.cena} />}
    </section>
  );
}
