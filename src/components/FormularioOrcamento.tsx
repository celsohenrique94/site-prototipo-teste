"use client";

import { useState, type SubmitEvent } from "react";
import { montarLinkWhatsApp } from "@/content/site";
import { montarMensagemOrcamento } from "@/lib/mensagem-orcamento";
import { registrarEvento } from "@/lib/rastreamento";
import {
  criarValoresIniciais,
  validarEtapaDadosPessoais,
  validarEtapaServicoLocal,
  type ErrosFormulario,
  type SituacaoFormulario,
  type ValoresFormulario,
} from "@/lib/validacao-formulario-orcamento";
import { IndicadorEtapas } from "./formulario/IndicadorEtapas";
import { EtapaServicoLocal } from "./formulario/EtapaServicoLocal";
import { EtapaDadosPessoais } from "./formulario/EtapaDadosPessoais";
import { ResumoOrcamento } from "./formulario/ResumoOrcamento";

export function FormularioOrcamento() {
  const [etapa, setEtapa] = useState<1 | 2>(1);
  const [valores, setValores] = useState<ValoresFormulario>(criarValoresIniciais);
  const [erros, setErros] = useState<ErrosFormulario>({});
  const [situacao, setSituacao] = useState<SituacaoFormulario>("inicial");

  const alterarValores = (alteracao: Partial<ValoresFormulario>) => {
    setValores((anterior) => ({ ...anterior, ...alteracao }));
  };

  const limparErro = (campo: keyof ErrosFormulario) => {
    setErros((anterior) => ({ ...anterior, [campo]: undefined }));
  };

  const avancarParaEtapaDadosPessoais = () => {
    const novosErros = validarEtapaServicoLocal(valores);
    setErros(novosErros);
    if (Object.keys(novosErros).length === 0) {
      setEtapa(2);
    }
  };

  const aoEnviarFormulario = (evento: SubmitEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (situacao === "enviando") return;

    const novosErros = validarEtapaDadosPessoais(valores);
    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) return;

    setSituacao("enviando");

    // Modo demonstração: não envia nem armazena os dados digitados
    window.setTimeout(() => {
      registrarEvento("quote_form_submit", {
        service: valores.servico,
        has_message: valores.mensagem.trim().length > 0,
      });
      setSituacao("sucesso");
    }, 350);
  };

  const reiniciarFormulario = () => {
    setValores(criarValoresIniciais());
    setErros({});
    setEtapa(1);
    setSituacao("inicial");
  };

  return (
    <div className="p-6 bg-white border-2 border-tinta sm:p-8">
      <IndicadorEtapas etapa={etapa} situacao={situacao} />

      {situacao === "sucesso" ? (
        <ResumoOrcamento
          valores={valores}
          linkWhatsAppResumo={montarLinkWhatsApp(
            undefined,
            montarMensagemOrcamento(valores)
          )}
          aoClicarWhatsApp={() =>
            registrarEvento("whatsapp_click", {
              location: "contact_form_success",
              service: valores.servico,
            })
          }
          aoReiniciar={reiniciarFormulario}
        />
      ) : (
        <form
          onSubmit={aoEnviarFormulario}
          noValidate
          className="flex flex-col gap-5"
        >
          {etapa === 1 ? (
            <EtapaServicoLocal
              valores={valores}
              erros={erros}
              aoAlterar={alterarValores}
              aoLimparErro={limparErro}
              aoAvancar={avancarParaEtapaDadosPessoais}
            />
          ) : (
            <EtapaDadosPessoais
              valores={valores}
              erros={erros}
              situacao={situacao}
              aoAlterar={alterarValores}
              aoLimparErro={limparErro}
              aoVoltar={() => {
                setErros({});
                setEtapa(1);
              }}
            />
          )}
        </form>
      )}
    </div>
  );
}
