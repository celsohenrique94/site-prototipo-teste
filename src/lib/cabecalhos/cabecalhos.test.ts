import { describe, expect, it } from "vitest";
import { GRUPOS_SERVICOS, LISTA_SERVICOS } from "@/content/catalogo/servicos";
import { criarMaquete } from "@/lib/casos-imovel/maquete";
import { criarPincelFalso } from "@/lib/casos-imovel/pincel-falso";
import type { IdCenaCabecalho } from "./cena";
import { CENAS } from "./cenas";
import { criarRetangulo, desenharVolume } from "./volumes";

const cenas = Object.entries(CENAS) as [
  IdCenaCabecalho,
  (typeof CENAS)[IdCenaCabecalho],
][];

function desenhar(id: IdCenaCabecalho, tempo: number, compacta: boolean) {
  const cena = CENAS[id];
  const vista = cena.calcularVista(tempo, compacta);
  const { ctx, textos, invalidos } = criarPincelFalso();
  const maquete = criarMaquete(ctx, "sans-serif");
  Object.assign(maquete.camera, {
    giro: vista.giro,
    inclinacao: vista.inclinacao,
    escala: (compacta ? 390 : 864) / vista.largura,
    centroX: 400,
    centroY: 220,
  });
  cena.desenhar(maquete, tempo, compacta);
  return { textos, invalidos, vista };
}

describe.each(cenas)("cabeçalho de %s", (id, cena) => {
  it.each([
    ["no celular", true],
    ["no computador", false],
  ])("só usa números válidos do começo ao fim %s", (_lugar, compacta) => {
    for (let tempo = 0; tempo <= cena.duracao; tempo += 0.1) {
      const { invalidos, vista } = desenhar(id, tempo, compacta);
      const momento = `em ${tempo.toFixed(1)} s`;
      expect(invalidos, momento).toEqual([]);
      expect(vista.largura, momento).toBeGreaterThan(0);
    }
  });
});

describe("cabeçalho de Serviços", () => {
  it("tem uma etapa para cada grupo e termina junto com a última", () => {
    const { fins = [], duracao } = CENAS.servicos;
    expect(fins).toHaveLength(GRUPOS_SERVICOS.length);
    expect(fins).toEqual([...new Set(fins)].sort((a, b) => a - b));
    expect(fins.at(-1)).toBe(duracao);
  });
});

describe("cabeçalho de Sobre", () => {
  it("termina reto e parado, para não deformar a marca", () => {
    const { giro, soltura } = CENAS.sobre.calcularVista(
      CENAS.sobre.duracao,
      false
    );
    expect(giro).toBe(0);
    expect(soltura).toBe(0);
  });
});

describe("cabeçalho de Projetos de engenharia", () => {
  it("só dá nome às camadas que a página descreve", () => {
    const { textos } = desenhar("projetos", 1.5, false);
    const servico = LISTA_SERVICOS.find(({ cena }) => cena === "projetos");
    const descricao = servico?.descricaoCurta.toLowerCase();
    expect(textos).toHaveLength(5);
    for (const nome of textos) {
      expect(descricao).toContain(nome.toLowerCase());
    }
  });
});

describe("cabeçalho de Aprovações", () => {
  it("só cita órgãos que a página menciona", () => {
    const { textos } = desenhar("aprovacoes", 1, false);
    const servico = LISTA_SERVICOS.find(({ cena }) => cena === "aprovacoes");
    const pagina = JSON.stringify(servico).toLowerCase();
    expect(textos).toHaveLength(3);
    for (const nome of textos) expect(pagina).toContain(nome.toLowerCase());
  });
});

describe("cabeçalho de Topografia", () => {
  it("só escreve as medidas quando o terreno já virou planta", () => {
    expect(desenhar("topografia", 3, false).textos).toEqual([]);
    const { textos } = desenhar("topografia", CENAS.topografia.duracao, false);
    expect(new Set(textos).size).toBe(4);
    for (const medida of textos) expect(medida).toMatch(/^\d+,\d{2} m$/);
  });
});

describe("páginas de serviço", () => {
  it("têm cada uma a sua maquete, sem repetir", () => {
    const usadas = LISTA_SERVICOS.map(({ cena }) => cena);
    expect(new Set(usadas).size).toBe(LISTA_SERVICOS.length);
  });
});

describe("desenharVolume", () => {
  const contarFaces = (altura: number) => {
    const { ctx } = criarPincelFalso();
    const maquete = criarMaquete(ctx, "sans-serif");
    Object.assign(maquete.camera, { giro: -0.4, inclinacao: 0.8 });
    let faces = 0;
    const pintarForma = () => void faces++;
    desenharVolume(
      { ...maquete, pintarForma },
      [criarRetangulo(0, 0, 4, 4)],
      { base: 0, altura, corTopo: "#FFFFFF" }
    );
    return faces;
  };

  it("mostra só as duas paredes voltadas para quem olha", () => {
    expect(contarFaces(3)).toBe(2);
  });

  it("não desenha nada enquanto não tem altura", () => {
    expect(contarFaces(0)).toBe(0);
  });
});
