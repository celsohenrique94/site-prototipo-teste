import {
  calcularCentro,
  chegada,
  criarCasa,
  fechar,
  trecho,
  type Arvore,
  type Casa,
  type Poligono,
  type Ponto,
} from "@/lib/casos-imovel/geometria";
import { CORES, type Maquete, type RGB } from "@/lib/casos-imovel/maquete";
import type { CenaCabecalho } from "../cena";
import {
  criarPecasDeArvores,
  criarSombraDePredio,
  desenharPredio,
  pintarDoFundoParaFrente,
  tracejarVolume,
  type Peca,
  type Retangulo,
} from "../desenhos/pecas";
import { desenharPrefeitura } from "../desenhos/reurb/prefeitura";
import {
  calcularEspessuraDaMedicao,
  criarCirculo,
  criarRetangulo,
  desenharVolume,
  elevar,
} from "../volumes";

const MEIA_LARGURA = 49;
const MEIA_PROFUNDIDADE = 31;
const AGUA = "#C3CDF7";
/** Abaixo desta escala, em pixels por metro, os nomes no chão não se leem. */
const ESCALA_MINIMA_DOS_NOMES = 4.6;

type Progresso = (inicio: number, fim: number) => number;

interface Segmento {
  /** Escrito na rua em frente à área. */
  nome: string;
  area: Retangulo;
  casas?: Casa[];
  arvores?: Arvore[];
  sombras?: { planta: Retangulo; altura: number }[];
  desenharChao?: (maquete: Maquete, progresso: Progresso) => void;
  criarPecas?: (maquete: Maquete, pronto: number) => Peca[];
}

const linha = (maquete: Maquete, pontos: Poligono, proporcao = 1) =>
  maquete.tracar(
    maquete.noChao(pontos),
    proporcao,
    CORES.cobalto,
    maquete.espessuraDoFio() * 0.8
  );

const casa = (
  x: number,
  y: number,
  largura: number,
  profundidade: number,
  altura = 2.8,
  giro = 0
) => criarCasa({ x, y, largura, profundidade, giro, altura });

const arvore = (x: number, y: number, raio = 1.5): Arvore => ({ x, y, raio });

// Canteiro
const OBRA: Retangulo = [29.5, 7, 40.5, 17];
const ANDARES_PREVISTOS = 4;
const ANDARES_PRONTOS = 2;
const ALTURA_DO_ANDAR = 3.2;
const GRUA: Ponto = [44.4, 8];

function desenharGrua(maquete: Maquete, pronto: number) {
  const [x, y] = GRUA;
  const altura = 19 * pronto;
  const bloco = (planta: Retangulo, base: number, alto: number) =>
    desenharVolume(maquete, [criarRetangulo(...planta)], {
      base,
      altura: alto,
      corTopo: "#FFFFFF",
    });
  bloco([x - 0.6, y - 0.6, x + 0.6, y + 0.6], 0, altura);
  maquete.comOpacidade(pronto * 3 - 2, () => {
    maquete.contornar(
      [
        maquete.projetar(x - 10, y, altura),
        maquete.projetar(x - 10, y, altura - 5),
      ],
      "#7D8EE8",
      1.2
    );
    bloco([x - 13, y - 0.4, x + 3.6, y + 0.4], altura, 0.9);
  });
}

// Loteamento
const LOTES_NOVOS: Retangulo[] = [0.8, 14.2].flatMap((y) =>
  [-1.4, 4.7, 10.8, 16.9].map((x): Retangulo => [x, y, x + 5.6, y + 10])
);
const AREA_VERDE = LOTES_NOVOS.length - 1;

// Represa
const MARGEM: Retangulo = [-11, -29, 17, -14.4];
const NIVEL_DA_AGUA = 2.6;
const REPRESADO: Poligono = [
  [-9.4, -29],
  [15.4, -29],
  [15.4, -14.6],
  [-8.2, -14.6],
  [-10, -21],
];
const BARRAGEM: Retangulo = [-11, -14.6, 17, -13];
const RIO: Poligono = [
  [0.4, -13],
  [5.4, -13],
  [6.6, -8],
  [5.6, -4],
  [0.8, -4],
  [1.6, -8],
];
const TERRA_CLARA: RGB = [233, 236, 228];
const TERRA_ESCURA: RGB = [186, 194, 190];

// Bairro em regularização: nenhuma divisa é reta com a outra
const LOTES_DO_BAIRRO: Poligono[] = [
  [[-46.4, 0.6], [-39, 0.6], [-39.8, 10.6], [-46.4, 10]],
  [[-39, 0.6], [-32, 0.6], [-31.6, 11], [-39.8, 10.6]],
  [[-32, 0.6], [-25.6, 0.6], [-25.6, 10.4], [-31.6, 11]],
  [[-46.4, 13], [-40.4, 13.8], [-39.4, 24.4], [-46.4, 24.4]],
  [[-40.4, 13.8], [-32.6, 14], [-33, 24.4], [-39.4, 24.4]],
  [[-32.6, 14], [-25.6, 13.2], [-25.6, 24.4], [-33, 24.4]],
];

const PREFEITURA: Retangulo = [-19.4, 4, -7.6, 12];

// Sítio
const PLANTACOES: Retangulo[] = [
  [-45, -27.4, -32.6, -14.6],
  [-30.6, -27.4, -17, -18.4],
];

// Indústria
const TANQUES: Ponto[] = [
  [41.6, -24],
  [41.6, -16.6],
];

/** Na ordem dos itens da página: cada um acende junto com a sua área. */
export const SEGMENTOS: Segmento[] = [
  {
    nome: "Canteiros",
    area: [26, 0, 48, 25],
    sombras: [{ planta: OBRA, altura: ANDARES_PRONTOS * ALTURA_DO_ANDAR }],
    desenharChao: (maquete, progresso) =>
      maquete.pintarChao(
        criarRetangulo(26, 0, 48, 25),
        CORES.terraBatida,
        progresso(0.3, 0.8)
      ),
    criarPecas: (maquete, pronto) => [
      { ponto: GRUA, desenhar: () => desenharGrua(maquete, pronto) },
      {
        ponto: [35, 12],
        desenhar: () => {
          desenharPredio(maquete, OBRA, {
            andares: ANDARES_PRONTOS,
            alturaDoAndar: ALTURA_DO_ANDAR,
            subida: pronto,
          });
          maquete.comOpacidade(pronto, () =>
            tracejarVolume(
              maquete,
              OBRA,
              ANDARES_PREVISTOS * ALTURA_DO_ANDAR,
              "#7D8EE8"
            )
          );
        },
      },
    ],
  },
  {
    nome: "Loteamentos",
    area: [-2, 0, 23, 25],
    casas: [casa(1.4, 5.4, 4.2, 5), casa(7.5, 5.8, 4.2, 5), casa(13.6, 19, 4.2, 5)],
    arvores: [arvore(18.2, 17, 1.2), arvore(21, 18.6, 1.4), arvore(18.8, 21.8, 1.4)],
    desenharChao: (maquete, progresso) =>
      LOTES_NOVOS.forEach((lote, i) => {
        const contorno = criarRetangulo(...lote);
        maquete.pintarChao(
          contorno,
          i === AREA_VERDE ? CORES.verde : "#FFFFFF",
          progresso(0.4, 0.8)
        );
        linha(maquete, fechar(contorno), progresso(0.4 + (i % 4) * 0.08, 1));
      }),
  },
  {
    nome: "Indústrias",
    area: [20, -29, 48, -4],
    casas: [casa(29.4, -21.6, 15, 10.4, 5), casa(29.4, -10, 15, 8, 4.2)],
    sombras: TANQUES.map(([x, y]) => ({
      planta: [x - 2, y - 2, x + 2, y + 2],
      altura: 5,
    })),
    criarPecas: (maquete, pronto) =>
      TANQUES.map((ponto) => ({
        ponto,
        desenhar: () =>
          desenharVolume(maquete, [criarCirculo(...ponto, 2.8)], {
            base: 0,
            altura: 5.6 * pronto,
            corTopo: "#FFFFFF",
          }),
      })),
  },
  {
    nome: "Imóveis rurais",
    area: [-48, -29, -14, -4],
    casas: [casa(-21.6, -11, 7, 6.4)],
    arvores: [
      arvore(-45, -8, 1.8),
      arvore(-41, -6.6, 1.5),
      arvore(-37.4, -9, 1.7),
      arvore(-33, -6.8, 1.5),
      arvore(-16, -6.6, 1.4),
    ],
    desenharChao(maquete, progresso) {
      maquete.pintarChao(
        criarRetangulo(-48, -29, -14, -4),
        CORES.verde,
        progresso(0.3, 0.8)
      );
      for (const [x0, y0, x1, y1] of PLANTACOES) {
        maquete.pintarChao(
          criarRetangulo(x0, y0, x1, y1),
          "#CFDCC6",
          progresso(0.5, 0.9)
        );
        for (let y = y0 + 1.2; y < y1; y += 1.6) {
          maquete.tracar(
            maquete.noChao([
              [x0 + 0.6, y],
              [x1 - 0.6, y],
            ]),
            progresso(0.6, 1.1),
            "#A9BC9E",
            maquete.espessuraDoFio()
          );
        }
      }
    },
  },
  {
    nome: "Barragens",
    area: [-11, -29, 17, -4],
    desenharChao: (maquete, progresso) =>
      maquete.pintarChao(RIO, AGUA, progresso(0.8, 1.2)),
    criarPecas: (maquete, pronto) => [
      {
        ponto: [3, -22],
        desenhar() {
          const nivel = NIVEL_DA_AGUA * pronto;
          desenharVolume(maquete, [criarRetangulo(...MARGEM)], {
            base: 0,
            altura: nivel,
            corTopo: CORES.verde,
            faceClara: TERRA_CLARA,
            faceEscura: TERRA_ESCURA,
          });
          maquete.comOpacidade(pronto, () =>
            maquete.pintarForma(maquete.noChao(REPRESADO, nivel), AGUA)
          );
          desenharVolume(maquete, [criarRetangulo(...BARRAGEM)], {
            base: 0,
            altura: 4 * pronto,
            corTopo: "#FFFFFF",
          });
        },
      },
    ],
  },
  {
    nome: "REURB",
    area: [-48, 0, -25, 25],
    casas: LOTES_DO_BAIRRO.map((lote, i) => {
      const [x, y] = calcularCentro(lote);
      const giro = [0.1, -0.08, 0.05, -0.1, 0.07, -0.04][i];
      return casa(x, y, 4.4 + (i % 3) * 0.3, 5, i === 1 ? 4.4 : 2.7, giro);
    }),
    desenharChao: (maquete, progresso) =>
      LOTES_DO_BAIRRO.forEach((lote, i) => {
        maquete.pintarChao(lote, CORES.regular, progresso(0.6, 1.1));
        linha(maquete, fechar(lote), progresso(0.4 + (i % 3) * 0.1, 1));
      }),
  },
  {
    nome: "Prefeituras",
    area: [-22, 0, -5, 25],
    arvores: [
      arvore(-19.6, 17.4, 1.3),
      arvore(-7.6, 17.4, 1.3),
      arvore(-19.6, 22, 1.5),
      arvore(-7.6, 22, 1.5),
    ],
    sombras: [{ planta: PREFEITURA, altura: 5 }],
    desenharChao(maquete, progresso) {
      maquete.pintarChao(
        criarRetangulo(-21.4, 15, -5.6, 24.4),
        CORES.verde,
        progresso(0.4, 0.9)
      );
      maquete.pintarChao(
        criarRetangulo(-15, 13, -12, 25),
        CORES.rua,
        progresso(0.4, 0.9)
      );
    },
    criarPecas: (maquete, pronto) => [
      {
        ponto: [-13.5, 8],
        desenhar: () =>
          maquete.comOpacidade(pronto, () =>
            elevar(maquete, 4 * (1 - pronto), () =>
              desenharPrefeitura(maquete, PREFEITURA)
            )
          ),
      },
    ],
  },
];

const PASSO = 1.2;
const FINS = SEGMENTOS.map((_, i) => PASSO * (i + 1));

const criarPecaDeCasa = (
  maquete: Maquete,
  original: Casa,
  pronto: number
): Peca => ({
  ponto: [original.x, original.y],
  desenhar: () =>
    maquete.comOpacidade(Math.min(1, pronto * 3), () =>
      maquete.desenharObjetos({
        casas: [{ ...original, altura: original.altura * pronto }],
        arvores: [],
      })
    ),
});

/** Um só território com todos os clientes: cada área é medida e ganha vida. */
export const segmentos: CenaCabecalho = {
  duracao: FINS[FINS.length - 1],
  fins: FINS,
  calcularVista: (_tempo, compacta) => ({
    giro: -0.4,
    inclinacao: 0.72,
    largura: compacta ? 116 : 112,
    // No computador, o texto fica só no alto: a maquete pode avançar para a esquerda.
    foco: compacta ? [0, 0] : [16.6, 7],
    descida: compacta ? 0 : 1,
  }),
  desenhar(maquete, tempo) {
    const { camera, noChao, pintarChao } = maquete;
    const progressos = SEGMENTOS.map(
      (_, i): Progresso =>
        (inicio, fim) =>
          trecho(tempo, i * PASSO + inicio, i * PASSO + fim)
    );
    const prontos = SEGMENTOS.map((_, i) =>
      trecho(tempo, i * PASSO + 0.4, i * PASSO + PASSO, chegada)
    );

    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE);
    pintarChao(
      criarRetangulo(
        -MEIA_LARGURA,
        -MEIA_PROFUNDIDADE,
        MEIA_LARGURA,
        MEIA_PROFUNDIDADE
      ),
      CORES.rua
    );
    SEGMENTOS.forEach(({ area, desenharChao }, i) => {
      const contorno = criarRetangulo(...area);
      pintarChao(contorno, CORES.terreno);
      desenharChao?.(maquete, progressos[i]);
      maquete.tracar(
        noChao(fechar(contorno)),
        progressos[i](0.5, 1.1),
        CORES.cobalto,
        maquete.espessuraDoFio() * 1.3
      );
    });

    const arvores = SEGMENTOS.flatMap((segmento, i) =>
      prontos[i]
        ? (segmento.arvores ?? []).map((item) => ({
            ...item,
            raio: item.raio * prontos[i],
          }))
        : []
    );
    const emObra = SEGMENTOS.map((segmento, i) => ({
      segmento,
      pronto: prontos[i],
    })).filter(({ pronto }) => pronto > 0);
    maquete.desenharSombras({
      casas: emObra.flatMap(({ segmento, pronto }) => [
        ...(segmento.casas ?? []).map((item) => ({
          ...item,
          altura: item.altura * pronto,
        })),
        ...(segmento.sombras ?? []).map(({ planta, altura }) =>
          criarSombraDePredio(planta, altura * pronto - 1)
        ),
      ]),
      arvores,
    });
    pintarDoFundoParaFrente(maquete, [
      ...criarPecasDeArvores(maquete, arvores),
      ...emObra.flatMap(({ segmento, pronto }) => [
        ...(segmento.casas ?? []).map((item) =>
          criarPecaDeCasa(maquete, item, pronto)
        ),
        ...(segmento.criarPecas?.(maquete, pronto) ?? []),
      ]),
    ]);

    SEGMENTOS.forEach(({ nome, area }, i) => {
      maquete.comOpacidade(1 - progressos[i](0.9, PASSO + 0.1), () =>
        maquete.tracar(
          noChao(fechar(criarRetangulo(...area))),
          progressos[i](0, 0.6),
          CORES.campo,
          calcularEspessuraDaMedicao(maquete)
        )
      );
      if (camera.escala < ESCALA_MINIMA_DOS_NOMES) return;
      maquete.escreverNoChao(
        nome,
        [(area[0] + area[2]) / 2, area[3] + 2.2],
        2.5,
        progressos[i](0.5, 1)
      );
    });
  },
};
