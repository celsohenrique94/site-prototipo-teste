import { describe, expect, it } from "vitest";
import { CONTEUDO_INICIO } from "@/content/paginas/inicio";
import type { IdCaso } from "@/content/catalogo/servicos";
import { CENAS } from "./cenas";
import { areaEmHectares } from "./cenas/imoveis-rurais";
import { areaConstruida } from "./cenas/regularizacao-da-construcao";
import { areaReal, areaRegistrada } from "./cenas/retificacao-de-area";
import { calcularArea, calcularCentro, formatarNumero } from "./geometria";
import { criarMaquete } from "./maquete";
import {
  calcularEtapa,
  calcularProgressoEtapas,
  enquadrar,
} from "./motor";

const cenas = Object.entries(CENAS) as [IdCaso, (typeof CENAS)[IdCaso]][];
const { historias } = CONTEUDO_INICIO.casos;

/** Pincel falso: anota os textos e os números que não dariam para desenhar. */
function criarPincelFalso() {
  const textos: string[] = [];
  const invalidos: string[] = [];
  const anotar = (nome: string, valor: unknown) => {
    if (typeof valor === "number" && !Number.isFinite(valor)) {
      invalidos.push(nome);
    }
  };
  const ctx = new Proxy({} as Record<string, unknown>, {
    get(alvo, nome: string) {
      if (nome in alvo) return alvo[nome];
      if (nome === "globalAlpha") return 1;
      return (...valores: unknown[]) => {
        valores.forEach((valor) => anotar(nome, valor));
        if (nome === "arc" && Number(valores[2]) < 0) invalidos.push("raio");
        if (nome === "fillText") textos.push(String(valores[0]));
        if (nome === "getTransform") return { a: 1 };
        if (nome === "createLinearGradient") return { addColorStop() {} };
      };
    },
    set(alvo, nome: string, valor) {
      anotar(nome, valor);
      alvo[nome] = valor;
      return true;
    },
  });
  return {
    ctx: ctx as unknown as CanvasRenderingContext2D,
    textos,
    invalidos,
  };
}

function desenhar(id: IdCaso, tempo: number) {
  const cena = CENAS[id];
  const { ctx, textos, invalidos } = criarPincelFalso();
  const maquete = criarMaquete(ctx, "sans-serif");
  Object.assign(maquete.camera, {
    giro: cena.giro,
    inclinacao: cena.calcularInclinacao(tempo),
    escala: enquadrar(cena, 740, 604).escala,
    centroX: 370,
    centroY: 300,
  });
  cena.desenhar(maquete, tempo);
  return { textos, invalidos };
}

describe.each(cenas)("cena de %s", (id, cena) => {
  it("só usa números válidos do começo ao fim", () => {
    for (let tempo = 0; tempo <= cena.fins[3]; tempo += 0.1) {
      expect(desenhar(id, tempo).invalidos, `em ${tempo.toFixed(1)} s`).toEqual(
        []
      );
    }
  });

  it("tem quatro etapas em ordem", () => {
    const ordenados = [...cena.fins].sort((a, b) => a - b);
    expect(cena.fins).toEqual(ordenados);
    expect(new Set(cena.fins).size).toBe(4);
  });

  it("mantém a câmera dentro do enquadramento reservado", () => {
    const [menor, maior] = cena.inclinacoes;
    for (let tempo = 0; tempo <= cena.fins[3]; tempo += 0.1) {
      const inclinacao = cena.calcularInclinacao(tempo);
      expect(inclinacao).toBeGreaterThanOrEqual(menor - 1e-9);
      expect(inclinacao).toBeLessThanOrEqual(maior + 1e-9);
    }
  });
});

describe("medidas mostradas", () => {
  it("o texto da retificação repete as áreas do desenho", () => {
    const { etapas } = historias["retificacao-de-area"];
    expect(etapas[0].fala).toContain(formatarNumero(areaRegistrada));
    expect(etapas[2].fala).toContain(formatarNumero(areaReal));
  });

  it("o texto da construção repete a área do desenho", () => {
    const { etapas } = historias["regularizacao-da-construcao"];
    expect(etapas[3].fala).toContain(formatarNumero(areaConstruida));
  });

  it("a matrícula termina com a área real do terreno", () => {
    const { fins } = CENAS["retificacao-de-area"];
    expect(desenhar("retificacao-de-area", 0).textos).toContain("312,00 m²");
    expect(desenhar("retificacao-de-area", fins[3]).textos).toContain(
      "392,45 m²"
    );
  });

  it("os três cadastros rurais começam diferentes e terminam iguais", () => {
    const { fins } = CENAS["imoveis-rurais"];
    const areas = (tempo: number) =>
      desenhar("imoveis-rurais", tempo).textos.filter((texto) =>
        texto.endsWith(" ha")
      );
    expect(new Set(areas(0)).size).toBe(3);
    expect(areas(fins[3])).toEqual(
      Array(3).fill(`${formatarNumero(areaEmHectares)} ha`)
    );
  });
});

describe("andamento das etapas", () => {
  const fins: [number, number, number, number] = [2, 5, 7, 10];

  it("mostra a etapa que está tocando", () => {
    expect(calcularEtapa(fins, 0, false)).toBe(0);
    expect(calcularEtapa(fins, 2, false)).toBe(1);
    expect(calcularEtapa(fins, 6.9, false)).toBe(2);
  });

  it("ao parar no fim de uma etapa, continua mostrando ela", () => {
    expect(calcularEtapa(fins, 2, true)).toBe(0);
    expect(calcularEtapa(fins, 5, true)).toBe(1);
    expect(calcularEtapa(fins, 10, true)).toBe(3);
  });

  it("preenche uma barra por vez", () => {
    expect(calcularProgressoEtapas(fins, 3.5)).toEqual([1, 0.5, 0, 0]);
    expect(calcularProgressoEtapas(fins, 10)).toEqual([1, 1, 1, 1]);
  });
});

describe("geometria", () => {
  it("calcula área e centro de um lote", () => {
    const lote: [number, number][] = [
      [0, 0],
      [10, 0],
      [10, 20],
      [0, 20],
    ];
    expect(calcularArea(lote)).toBe(200);
    expect(calcularCentro(lote)).toEqual([5, 10]);
  });
});
