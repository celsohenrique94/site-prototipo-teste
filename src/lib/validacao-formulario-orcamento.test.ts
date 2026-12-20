import { describe, expect, it } from "vitest";
import {
  criarValoresIniciais,
  validarEtapaDadosPessoais,
  validarEtapaServicoLocal,
  type ValoresFormulario,
} from "@/lib/validacao-formulario-orcamento";

function criarValoresValidos(): ValoresFormulario {
  return {
    servico: "Topografia",
    cidadeEstado: "São José dos Pinhais, PR",
    nome: "Maria Silva",
    whatsapp: "(41) 99999 8888",
    mensagem: "",
  };
}

describe("criarValoresIniciais", () => {
  it("começa sem serviço escolhido, para ninguém pedir o errado sem perceber", () => {
    expect(criarValoresIniciais()).toEqual({
      servico: "",
      cidadeEstado: "",
      nome: "",
      whatsapp: "",
      mensagem: "",
    });
  });
});

describe("validarEtapaServicoLocal", () => {
  it("não retorna erros para serviço e local válidos", () => {
    expect(validarEtapaServicoLocal(criarValoresValidos())).toEqual({});
  });

  it("exige serviço selecionado", () => {
    const erros = validarEtapaServicoLocal({
      ...criarValoresValidos(),
      servico: criarValoresIniciais().servico,
    });

    expect(erros.servico).toBe("Selecione o tipo de serviço desejado.");
  });

  it("exige cidade e estado com ao menos 3 caracteres", () => {
    const erros = validarEtapaServicoLocal({
      ...criarValoresValidos(),
      cidadeEstado: "PR",
    });

    expect(erros.cidadeEstado).toBe(
      "Informe a cidade e o estado do projeto (ex.: São José dos Pinhais, PR)."
    );
  });
});

describe("validarEtapaDadosPessoais", () => {
  it("não retorna erros para nome e WhatsApp válidos", () => {
    expect(validarEtapaDadosPessoais(criarValoresValidos())).toEqual({});
  });

  it("exige nome com ao menos 2 caracteres", () => {
    const erros = validarEtapaDadosPessoais({
      ...criarValoresValidos(),
      nome: "M",
    });

    expect(erros.nome).toBe("Informe seu nome para contato.");
  });

  it("exige WhatsApp com ao menos 10 dígitos", () => {
    const erros = validarEtapaDadosPessoais({
      ...criarValoresValidos(),
      whatsapp: "(41) 9999",
    });

    expect(erros.whatsapp).toBe(
      "Informe um número de WhatsApp válido com DDD."
    );
  });

  it("aceita WhatsApp com ou sem máscara", () => {
    expect(
      validarEtapaDadosPessoais({
        ...criarValoresValidos(),
        whatsapp: "41999998888",
      })
    ).toEqual({});
  });
});
