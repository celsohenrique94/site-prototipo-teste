import {
  ArrowUpRightIcon,
  CheckIcon,
  WhatsappLogoIcon,
} from "@phosphor-icons/react";
import type { ValoresFormulario } from "@/lib/validacao-formulario-orcamento";

interface PropriedadesResumoOrcamento {
  valores: ValoresFormulario;
  linkWhatsAppResumo: string;
  aoClicarWhatsApp: () => void;
  aoReiniciar: () => void;
}

export function ResumoOrcamento({
  valores,
  linkWhatsAppResumo,
  aoClicarWhatsApp,
  aoReiniciar,
}: PropriedadesResumoOrcamento) {
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-5">
      <div className="inline-flex items-center gap-2 w-fit px-3 py-1.5 text-sucesso bg-sucessoFundo border border-sucessoBorda rounded-sm">
        <CheckIcon size={16} weight="bold" aria-hidden="true" />
        <span className="legendaMonoMedia text-sucesso">
          Solicitação validada (modo demonstração)
        </span>
      </div>

      <div>
        <h3 className="titulo4 text-grafite">
          Resumo preparado para {valores.nome}.
        </h3>
        <p className="mt-2 corpo3 text-ardosia">
          Este formulário opera em demonstração e não envia nem armazena os
          dados informados. Se preferir, abra o resumo diretamente no WhatsApp.
        </p>
      </div>

      <dl className="border-t-2 border-grafite divide-y divide-grafite/15">
        <div className="flex justify-between gap-4 py-3">
          <dt className="corpo6 font-medium text-ardosia">Serviço</dt>
          <dd className="subtitulo4 text-grafite">{valores.servico}</dd>
        </div>
        <div className="flex justify-between gap-4 py-3">
          <dt className="corpo6 font-medium text-ardosia">
            Cidade e estado
          </dt>
          <dd className="subtitulo4 text-grafite">{valores.cidadeEstado}</dd>
        </div>
        <div className="flex justify-between gap-4 py-3">
          <dt className="corpo6 font-medium text-ardosia">WhatsApp</dt>
          <dd className="subtitulo4 text-grafite">{valores.whatsapp}</dd>
        </div>
        {valores.mensagem.trim() && (
          <div className="flex justify-between gap-4 py-3">
            <dt className="corpo6 font-medium text-ardosia">Mensagem</dt>
            <dd className="text-right corpo6 text-grafite">
              {valores.mensagem}
            </dd>
          </div>
        )}
      </dl>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <a
          href={linkWhatsAppResumo}
          target="_blank"
          rel="noopener noreferrer"
          onClick={aoClicarWhatsApp}
          className="inline-flex items-center gap-2 min-h-12 px-5 py-3 botaoMedio text-white bg-sucessoBotao border border-sucessoBotaoBorda transition-colors duration-150 hover:bg-sucessoBotaoHover"
        >
          <WhatsappLogoIcon size={20} weight="fill" aria-hidden="true" />
          <span>Abrir resumo no WhatsApp</span>
          <ArrowUpRightIcon size={18} weight="bold" aria-hidden="true" />
        </a>

        <button
          type="button"
          onClick={aoReiniciar}
          className="inline-flex items-center min-h-12 px-4 botaoPequeno text-grafite bg-white border border-grafite transition-colors duration-150 hover:bg-grafite hover:text-white"
        >
          Preencher novamente
        </button>
      </div>
    </div>
  );
}
