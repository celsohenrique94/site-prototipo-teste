export type SituacaoFormulario = "inicial" | "enviando" | "sucesso";

export interface ValoresFormulario {
  servico: string;
  cidadeEstado: string;
  nome: string;
  whatsapp: string;
  mensagem: string;
}

export interface ErrosFormulario {
  servico?: string;
  cidadeEstado?: string;
  nome?: string;
  whatsapp?: string;
}

export function criarValoresIniciais(): ValoresFormulario {
  return {
    servico: "",
    cidadeEstado: "",
    nome: "",
    whatsapp: "",
    mensagem: "",
  };
}

export function validarEtapaServicoLocal(
  valores: ValoresFormulario
): ErrosFormulario {
  const novosErros: ErrosFormulario = {};
  if (!valores.servico.trim()) {
    novosErros.servico = "Selecione o tipo de serviço desejado.";
  }
  if (valores.cidadeEstado.trim().length < 3) {
    novosErros.cidadeEstado =
      "Informe a cidade e o estado do projeto (ex.: São José dos Pinhais, PR).";
  }
  return novosErros;
}

export function validarEtapaDadosPessoais(
  valores: ValoresFormulario
): ErrosFormulario {
  const novosErros: ErrosFormulario = {};
  if (valores.nome.trim().length < 2) {
    novosErros.nome = "Informe seu nome para contato.";
  }
  const digitosTelefone = valores.whatsapp.replace(/\D/g, "");
  if (digitosTelefone.length < 10) {
    novosErros.whatsapp = "Informe um número de WhatsApp válido com DDD.";
  }
  return novosErros;
}
