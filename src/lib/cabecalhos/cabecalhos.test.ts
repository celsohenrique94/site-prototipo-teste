import { describe, expect, it } from "vitest";
import { GRUPOS_SERVICOS, LISTA_SERVICOS } from "@/content/catalogo/servicos";
import { CONTEUDO_INICIO } from "@/content/paginas/inicio";
import { CONTEUDO_SOBRE } from "@/content/paginas/sobre";
import { criarMaquete } from "@/lib/casos-imovel/maquete";
import { criarPincelFalso } from "@/lib/casos-imovel/pincel-falso";
import type { CenaCabecalho, IdCenaCabecalho } from "./cena";
import { CENAS } from "./cenas";
import { SEGMENTOS } from "./cenas/segmentos";
import { NOME } from "./cenas/sobre";
import { DESENHOS } from "./desenhos";
import { volumesDoProjeto } from "./desenhos/projetos/terraplenagem";
import { criarRetangulo, desenharVolume } from "./volumes";

const animacoes = Object.entries({ ...CENAS, ...DESENHOS });

const desenhar = (id: IdCenaCabecalho, tempo: number, compacta: boolean) =>
  desenharCena(CENAS[id], tempo, compacta);

function desenharCena(cena: CenaCabecalho, tempo: number, compacta: boolean) {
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

describe.each(animacoes)("animação %s", (_id, cena) => {
  it.each([
    ["no celular", true],
    ["no computador", false],
  ])("só usa números válidos do começo ao fim %s", (_lugar, compacta) => {
    for (let tempo = 0; tempo <= cena.duracao; tempo += 0.1) {
      const { invalidos, vista } = desenharCena(cena, tempo, compacta);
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

describe("território dos clientes, na página inicial", () => {
  const { itens } = CONTEUDO_INICIO.segmentos;

  it("tem uma área para cada item, na mesma ordem e com um nome do título", () => {
    expect(SEGMENTOS).toHaveLength(itens.length);
    SEGMENTOS.forEach(({ nome }, i) =>
      expect(itens[i].titulo.toLowerCase()).toContain(nome.toLowerCase())
    );
  });

  it("termina junto com a última área", () => {
    const { fins = [], duracao } = CENAS.segmentos;
    expect(fins).toHaveLength(itens.length);
    expect(fins.at(-1)).toBe(duracao);
  });

  it("escreve os nomes no computador e não no celular, onde não se leem", () => {
    const { duracao } = CENAS.segmentos;
    expect(desenhar("segmentos", duracao, false).textos).toHaveLength(7);
    expect(desenhar("segmentos", duracao, true).textos).toEqual([]);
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

  it.each([
    ["no celular", true, 360, 250],
    ["no computador", false, 1440 * 0.6, 440],
  ])("termina com o nome inteiro à vista %s", (_lugar, compacta, largura, altura) => {
    const { duracao, calcularVista } = CENAS.sobre;
    const vista = calcularVista(duracao, compacta);
    const escala = largura / vista.largura;
    const descida = vista.descida ?? 0;
    const pontos = NOME.flat(2);
    const pe = Math.max(...pontos.map(([, y]) => y)) - vista.foco[1] + descida;
    const beirada = Math.max(...pontos.map(([x]) => Math.abs(x)));
    expect(NOME).toHaveLength("QUADRAT".length);
    expect(pe * escala).toBeLessThan(altura / 2 - 16);
    expect(beirada * escala).toBeLessThan(largura / 2 - 16);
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

describe("desenho da planta e memorial", () => {
  it("escreve no memorial uma linha para cada lado do lote", () => {
    const cena = DESENHOS["planta-e-memorial"];
    const { textos } = desenharCena(cena, cena.duracao, false);
    const linhas = textos.filter((texto) => /^\d a \d$/.test(texto));
    expect(linhas).toEqual(["1 a 2", "2 a 3", "3 a 4", "4 a 5", "5 a 1"]);
  });
});

describe("desenho do projeto de terraplenagem", () => {
  it("equilibra o corte e o aterro, como diz o texto da página", () => {
    const { corte, aterro } = volumesDoProjeto;
    expect(corte).toBeGreaterThan(0);
    expect(Math.round(corte)).toBe(Math.round(aterro));
  });
});

describe("desenhos das etapas do processo", () => {
  const processos = [
    { slug: "sobre", ...CONTEUDO_SOBRE.processo },
    {
      slug: "inicio",
      etapas: CONTEUDO_INICIO.porQue.itens,
      desenho: CONTEUDO_INICIO.porQue.desenho,
    },
    ...LISTA_SERVICOS.flatMap(({ slug, processo }) =>
      processo ? [{ slug, ...processo }] : []
    ),
  ];

  it.each(processos)(
    "em $slug, têm um fim para cada etapa e terminam com a última",
    ({ etapas, desenho }) => {
      const { fins = [], duracao } = DESENHOS[desenho!];
      expect(fins).toHaveLength(etapas.length);
      expect(fins).toEqual([...new Set(fins)].sort((a, b) => a - b));
      expect(fins.at(-1)).toBe(duracao);
    }
  );
});

describe("palavras escritas nos desenhos", () => {
  it.each([
    ["pavimentacao", ["Solo", "Sub-base", "Base", "Asfalto"]],
    ["urbanistico", ["Área verde", "Institucional"]],
    ["edificacoes", ["Residencial", "Comercial", "Industrial"]],
    ["do-alvara-a-averbacao", ["Alvará", "Habite-se", "Matrícula"]],
    ["quem-atendemos", ["Prefeitura", "Associação", "Proprietário"]],
    ["reurb-s", ["Prefeitura"]],
  ] as const)("%s termina com todos os nomes à mostra", (id, nomes) => {
    const cena = DESENHOS[id];
    const { textos } = desenharCena(cena, cena.duracao, true);
    expect([...new Set(textos)].sort()).toEqual([...nomes].sort());
  });
});

it("cada desenho aparece uma única vez no site", () => {
  const nosServicos = LISTA_SERVICOS.flatMap(({ secoes, processo }) => [
    processo?.desenho,
    ...secoes.flatMap(({ desenho, itens = [] }) => [
      desenho,
      ...itens.map((item) => item.desenho),
    ]),
  ]).filter(Boolean);
  const nasOutras = [
    CONTEUDO_INICIO.porQue.desenho,
    CONTEUDO_SOBRE.processo.desenho,
    ...CONTEUDO_SOBRE.areasAtuacao.itens.map(({ desenho }) => desenho),
  ];
  expect([...nosServicos, ...nasOutras].sort()).toEqual(
    Object.keys(DESENHOS).sort()
  );
});

describe("páginas de serviço", () => {
  it("têm desenho em todas as seções e processos", () => {
    for (const { slug, secoes, processo } of LISTA_SERVICOS) {
      for (const { id, desenho, itens = [] } of secoes) {
        const desenhada = desenho ?? itens[0]?.desenho;
        expect(desenhada, `${slug}#${id}`).toBeDefined();
      }
      if (processo) expect(processo.desenho, slug).toBeDefined();
    }
  });

  it("não deixam um item sem desenho ao lado de outro com desenho", () => {
    for (const { slug, secoes } of LISTA_SERVICOS) {
      for (const { id, itens = [] } of secoes) {
        const comDesenho = itens.filter(({ desenho }) => desenho).length;
        expect([0, itens.length], `${slug}#${id}`).toContain(comDesenho);
      }
    }
  });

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
