import { describe, expect, it } from "vitest";
import {
  GRUPOS_SERVICOS,
  LISTA_SERVICOS,
  buscarServicoPorSlug,
  listarDestaques,
  listarServicosPorGrupo,
} from "@/content/catalogo/servicos";
import { CONTEUDO_CONTATO } from "@/content/paginas/contato";
import { CONTEUDO_INICIO } from "@/content/paginas/inicio";
import { CONTEUDO_SOBRE } from "@/content/paginas/sobre";
import { REDIRECIONAMENTOS } from "@/content/redirecionamentos";
import { SEO_PAGINAS } from "@/content/site";

function existeDestino(destino: string): boolean {
  const [caminho, ancora] = destino.split("#");
  if (caminho === "/servicos") return true;

  const servico = buscarServicoPorSlug(caminho.replace("/servicos/", ""));
  if (!servico) return false;
  return !ancora || servico.secoes.some((secao) => secao.id === ancora);
}

describe("buscarServicoPorSlug", () => {
  it("encontra o serviço pelo slug", () => {
    expect(buscarServicoPorSlug("reurb")?.titulo).toBe(
      "Regularização fundiária (REURB)"
    );
  });

  it("retorna indefinido para slug inexistente", () => {
    expect(buscarServicoPorSlug("servico-inexistente")).toBeUndefined();
  });
});

describe("LISTA_SERVICOS", () => {
  it("não possui slugs duplicados", () => {
    const slugs = LISTA_SERVICOS.map((servico) => servico.slug);

    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("aparece inteira na página de serviços, sem repetição", () => {
    const servicosAgrupados = GRUPOS_SERVICOS.flatMap((grupo) =>
      listarServicosPorGrupo(grupo.id)
    );

    expect(servicosAgrupados).toHaveLength(LISTA_SERVICOS.length);
    expect(new Set(servicosAgrupados)).toEqual(new Set(LISTA_SERVICOS));
  });

  it("tem algo para mostrar no seletor em todos os serviços", () => {
    for (const servico of LISTA_SERVICOS) {
      expect(listarDestaques(servico).length, servico.slug).toBeGreaterThan(0);
    }
  });

  it("não repete âncoras dentro da mesma página", () => {
    for (const servico of LISTA_SERVICOS) {
      const ids = servico.secoes.map((secao) => secao.id);

      expect(new Set(ids).size, servico.slug).toBe(ids.length);
    }
  });
});

describe("links internos", () => {
  it("leva cada caso de regularização a uma seção que existe", () => {
    const casos = buscarServicoPorSlug("regularizacao-de-imoveis")?.casos ?? [];

    expect(casos).toHaveLength(6);
    for (const { destino } of casos) {
      const completo = destino.startsWith("#")
        ? `/servicos/regularizacao-de-imoveis${destino}`
        : destino;
      expect(existeDestino(completo), destino).toBe(true);
    }
  });

  it("redireciona os endereços antigos para páginas e seções que existem", () => {
    for (const { source, destination } of REDIRECIONAMENTOS) {
      expect(existeDestino(destination), source).toBe(true);
    }
  });

  it("leva as três frentes a serviços que existem", () => {
    for (const { caminho } of CONTEUDO_SOBRE.areasAtuacao.itens) {
      expect(existeDestino(caminho), caminho).toBe(true);
    }
  });
});

describe("diretrizes do contratante", () => {
  const textoDoSite = JSON.stringify([
    LISTA_SERVICOS,
    CONTEUDO_INICIO,
    CONTEUDO_SOBRE,
    CONTEUDO_CONTATO,
    SEO_PAGINAS,
  ]);

  it("não cita marcas nem modelos de equipamento", () => {
    expect(textoDoSite).not.toMatch(
      /CHCNAV|Leica|DJI|Matrice|Mavic|Apache|RTC360|Zenmuse|frota/i
    );
  });

  it("não publica credenciais ainda sem confirmação", () => {
    expect(textoDoSite).not.toMatch(
      /ANAC|DECEA|SisCLATEN|Ministério da Defesa|CEELH|NORMAM|Marinha|CREA/
    );
  });

  it("não deixa marcadores de texto provisório", () => {
    expect(textoDoSite).not.toMatch(/confirmar|\[[a-zà-ú]/i);
  });
});
