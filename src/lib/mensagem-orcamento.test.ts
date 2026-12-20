import { describe, expect, it } from "vitest";
import { CONTEUDO_CONTATO, SERVICO_INDEFINIDO } from "@/content/paginas/contato";
import { montarMensagemOrcamento } from "@/lib/mensagem-orcamento";

const VALORES = {
  servico: "Incorporação",
  cidadeEstado: "Curitiba, PR",
  nome: "Ana",
  whatsapp: "(41) 99999 8888",
  mensagem: "",
};

describe("montarMensagemOrcamento", () => {
  it("cita o serviço e a cidade", () => {
    expect(montarMensagemOrcamento(VALORES)).toBe(
      "Olá, equipe da Quadrat. Meu nome é Ana. Gostaria de solicitar um orçamento de Incorporação em Curitiba, PR."
    );
  });

  it("pede ajuda quando a pessoa ainda não sabe o serviço", () => {
    expect(CONTEUDO_CONTATO.opcoesServicoFormulario).toContain(
      SERVICO_INDEFINIDO
    );
    expect(
      montarMensagemOrcamento({
        ...VALORES,
        servico: SERVICO_INDEFINIDO,
        mensagem: " Casa sem escritura ",
      })
    ).toBe(
      "Olá, equipe da Quadrat. Meu nome é Ana. Preciso de ajuda para saber qual serviço contratar em Curitiba, PR. Observação: Casa sem escritura."
    );
  });
});
