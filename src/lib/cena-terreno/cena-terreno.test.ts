import { describe, expect, it } from "vitest";
import { CONTEUDO_INICIO } from "@/content/paginas/inicio";
import { calcularCamera } from "./camera";
import {
  calcularEstadoCena,
  calcularQuadroParado,
  INICIOS_ETAPAS,
  LIMITES_FALAS,
} from "./etapas";
import {
  PROGRAMA_MALHA,
  PROGRAMA_NUVEM,
  PROGRAMA_PLANTA,
  PROGRAMA_VOLUMES,
  type DefinicaoPrograma,
} from "./programas";
import { criarTerreno } from "./terreno";

describe("etapas da cena", () => {
  it("tem um texto e um marco para cada etapa do conteúdo", () => {
    const total = CONTEUDO_INICIO.cenaTerreno.etapas.length;
    expect(LIMITES_FALAS).toHaveLength(total);
    expect(INICIOS_ETAPAS).toHaveLength(total);
  });

  it("nunca sobrepõe dois textos", () => {
    for (let i = 1; i < LIMITES_FALAS.length; i++) {
      expect(LIMITES_FALAS[i][0]).toBeGreaterThan(LIMITES_FALAS[i - 1][1]);
    }
  });

  it("começa no primeiro texto em fundo escuro e termina no último em fundo claro", () => {
    expect(calcularEstadoCena(0)).toEqual({
      falaAtiva: 0,
      falasEncerradas: 0,
      etapaAtual: 0,
      fundoClaro: false,
    });
    expect(calcularEstadoCena(1)).toEqual({
      falaAtiva: 4,
      falasEncerradas: 4,
      etapaAtual: 4,
      fundoClaro: true,
    });
  });

  it("não mostra texto nenhum enquanto o fundo muda de cor", () => {
    expect(calcularEstadoCena(0.6075).falaAtiva).toBe(-1);
  });

  it("com menos movimento, sempre para em um quadro que tem texto", () => {
    for (let passo = 0; passo <= 100; passo++) {
      const quadro = calcularQuadroParado(passo / 100);
      expect(calcularEstadoCena(quadro).falaAtiva).not.toBe(-1);
    }
  });
});

describe("geometria do terreno", () => {
  const terreno = criarTerreno(true);
  const camposPorVertice = ({ campos }: DefinicaoPrograma) =>
    campos.reduce((total, [, tamanho]) => total + tamanho, 0);

  it.each([
    ["nuvem", terreno.nuvem, PROGRAMA_NUVEM],
    ["malha", terreno.malha, PROGRAMA_MALHA],
    ["volumes", terreno.volumes, PROGRAMA_VOLUMES],
    ["planta", terreno.planta, PROGRAMA_PLANTA],
  ])("%s só tem números válidos e vértices completos", (_, dados, programa) => {
    expect(dados.length).toBeGreaterThan(0);
    expect(dados.length % camposPorVertice(programa)).toBe(0);
    expect(dados.every(Number.isFinite)).toBe(true);
  });

  it("gera sempre o mesmo terreno", () => {
    expect(criarTerreno(true).planta).toEqual(terreno.planta);
  });

  it("usa menos pontos em telas pequenas", () => {
    expect(terreno.nuvem.length).toBeLessThan(
      criarTerreno(false).nuvem.length / 2
    );
  });
});

describe("câmera", () => {
  it.each([0, 0.4, 0.7, 0.82, 1])(
    "devolve uma matriz válida em %s, no computador e no celular",
    (progresso) => {
      for (const proporcao of [16 / 9, 390 / 771]) {
        const { matriz } = calcularCamera(progresso, proporcao, 0);
        expect(matriz.every(Number.isFinite)).toBe(true);
      }
    }
  );
});
