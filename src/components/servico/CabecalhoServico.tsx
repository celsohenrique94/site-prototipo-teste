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

interface PropriedadesCabecalhoServico {
  servico: RegistroServico;
}

export function CabecalhoServico({ servico }: PropriedadesCabecalhoServico) {
  const linkWhatsAppServico = montarLinkWhatsApp(servico.titulo);
  const grupo = GRUPOS_SERVICOS.find((item) => item.id === servico.grupo);

  return (
    <section className="relative overflow-hidden bg-tinta text-white">
      <div className="relative z-10 max-w-7xl mx-auto px-4 pt-8 pb-3 sm:px-6 md:pt-10 lg:min-h-[520px] lg:px-8 lg:pb-16">
        <TrilhaNavegacao
          tom="escuro"
          itens={[
            { rotulo: "Início", caminho: "/" },
            { rotulo: "Serviços", caminho: "/servicos" },
            { rotulo: servico.titulo },
          ]}
        />

        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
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
        </div>
      </div>
      <CenaCabecalho id={servico.cena} />
    </section>
  );
}
