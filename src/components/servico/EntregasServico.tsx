import { CheckIcon } from "@phosphor-icons/react";
import type { RegistroServico } from "@/content/catalogo/servicos";
import { cn } from "@/lib/estilos";

interface PropriedadesEntregasServico {
  servico: RegistroServico;
}

export function EntregasServico({ servico }: PropriedadesEntregasServico) {
  return (
    <section
      className={cn(
        "max-w-7xl mx-auto px-4 pb-12 sm:px-6 md:pb-16 lg:px-8",
        servico.processo && "pt-12 md:pt-16"
      )}
    >
      <div className="grid grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-2">
        <div className="pt-5 border-t-2 border-tinta">
          <h2 className="titulo3 text-tinta">O que você recebe</h2>
          <ul className="mt-4 divide-y divide-tinta/15">
            {servico.entregas.map((entrega) => (
              <li
                key={entrega}
                className="flex items-start gap-3 py-3 corpo3 text-corpo"
              >
                <CheckIcon
                  size={18}
                  weight="bold"
                  className="shrink-0 mt-1 text-cobalto"
                  aria-hidden="true"
                />
                <span>{entrega}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-5 border-t-2 border-tinta">
          <h2 className="titulo3 text-tinta">Para pedir o orçamento</h2>
          <ul className="mt-4 divide-y divide-tinta/15">
            {servico.paraOrcamento.map((item) => (
              <li key={item} className="py-3 corpo3 text-corpo">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="max-w-[80ch] mt-6 corpo6 text-ardosiaClara">
        A lista exata vai na proposta, conforme o serviço contratado.
        {servico.dependeDeOrgaoPublico &&
          " Documentos emitidos por órgãos públicos e cartórios dependem da análise de cada um."}
      </p>
    </section>
  );
}
