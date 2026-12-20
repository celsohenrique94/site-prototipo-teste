import { describe, expect, it } from "vitest";
import { DADOS_SITE, montarLinkWhatsApp, REDES_SOCIAIS } from "@/content/site";

function extrairMensagem(link: string): string {
  return new URL(link).searchParams.get("text") ?? "";
}

describe("REDES_SOCIAIS", () => {
  it.each([
    ["instagram", /^https:\/\/(www\.)?instagram\.com\/.+/],
    ["facebook", /^https:\/\/(www\.)?facebook\.com\/.+/],
  ] as const)("%s está vazio ou leva ao perfil", (rede, formatoPerfil) => {
    const endereco = REDES_SOCIAIS[rede];
    expect(endereco === "" || formatoPerfil.test(endereco)).toBe(true);
  });
});

describe("montarLinkWhatsApp", () => {
  it("usa o número oficial e a mensagem padrão", () => {
    const link = new URL(montarLinkWhatsApp());

    expect(link.origin).toBe("https://api.whatsapp.com");
    expect(link.searchParams.get("phone")).toBe(DADOS_SITE.numeroWhatsApp);
    expect(link.searchParams.get("text")).toBe(
      "Olá, equipe da Quadrat. Gostaria de solicitar um orçamento."
    );
  });

  it("inclui o assunto na mensagem padrão", () => {
    expect(extrairMensagem(montarLinkWhatsApp("Topografia"))).toBe(
      "Olá, equipe da Quadrat. Gostaria de solicitar um orçamento para Topografia."
    );
  });

  it("prioriza a mensagem personalizada sobre o assunto", () => {
    const mensagem =
      "Olá, equipe da Quadrat. Meu nome é Ana. Gostaria de solicitar um orçamento de Batimetria em Curitiba, PR.";

    expect(extrairMensagem(montarLinkWhatsApp("Topografia", mensagem))).toBe(
      mensagem
    );
  });
});
