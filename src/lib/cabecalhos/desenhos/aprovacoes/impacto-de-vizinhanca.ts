import {
  calcularCentro,
  chegada,
  criarCasa,
  trecho,
  type Arvore,
  type Ponto,
} from "@/lib/casos-imovel/geometria";
import { CORES } from "@/lib/casos-imovel/maquete";
import { misturar } from "@/lib/cena-terreno/matematica";
import type { CenaCabecalho } from "../../cena";
import { criarRetangulo } from "../../volumes";
import {
  criarPecasDeArvores,
  criarPecasDeCasas,
  criarSombraDePredio,
  criarVista,
  desenharCarro,
  desenharFolhaPresa,
  desenharListaConferida,
  desenharPredio,
  linear,
  pintarDoFundoParaFrente,
  type Retangulo,
} from "../pecas";
import { SOMBRA_CLARA } from "../relevo";

const MEIA_LARGURA = 31;
const MEIA_PROFUNDIDADE = 19;
const ALTURA_DO_ANDAR = 2.9;
const TOTAL_DE_ANDARES = 5;

const EMPREENDIMENTO: Retangulo = [-5.5, -6.6, 6.5, 3.4];
const CENTRO: Ponto = [0.5, -1.6];
const QUADRA_DO_MEIO = criarRetangulo(-8, -8.4, 9, 5);

const criarFileira = (limites: number[], y0: number, y1: number) =>
  limites
    .slice(0, -1)
    .map((x, i) => criarRetangulo(x + 0.4, y0, limites[i + 1] - 0.4, y1));
const VIZINHOS = [
  ...criarFileira([-31, -20, -9, 1, 11, 21, 31], -18.4, -9.6),
  ...criarFileira([-31, -20, -8.6], -8.4, 5),
  ...criarFileira([9.6, 20, 31], -8.4, 5),
  ...criarFileira([-31, -20, -9, 1, 11, 21, 31], 12, 18.6),
].map((lote) => {
  const centro = calcularCentro(lote);
  return {
    lote,
    centro,
    distancia: Math.hypot(centro[0] - CENTRO[0], centro[1] - CENTRO[1]),
  };
});
const RAIO_DO_ESTUDO = 24;

const casas = VIZINHOS.map(({ centro: [x, y] }, i) =>
  criarCasa({
    x,
    y,
    largura: 6.4,
    profundidade: y > 10 ? 4.6 : 6,
    giro: ((i % 3) - 1) * 0.03,
    altura: i % 5 === 2 ? 4.6 : 3,
  })
);
/** Arborização da calçada: uma das medidas que compensam o impacto. */
const ARVORES_NOVAS: Arvore[] = [-26, -18, -10, -2, 6, 14, 22, 29].map(
  (x) => ({ x, y: 5.8, raio: 1.3 })
);
const CARROS = [
  { de: -34, velocidade: 9, y: 7.6 },
  { de: -54, velocidade: 10, y: 7.6 },
];

/** O estudo mede até onde o empreendimento mexe com o entorno e propõe como compensar. */
export const impactoDeVizinhanca: CenaCabecalho = {
  duracao: 5.8,
  calcularVista: criarVista({ largura: 78, inclinacao: 0.7, descida: 3 }),
  desenhar(maquete, tempo) {
    const { pintarChao, noChao } = maquete;
    const subida = trecho(tempo, 0.3, 1.5);
    const alcance = RAIO_DO_ESTUDO * trecho(tempo, 1.5, 3, linear);

    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE, SOMBRA_CLARA);
    pintarChao(
      criarRetangulo(-MEIA_LARGURA, 6.6, MEIA_LARGURA, 11),
      "#DDE1EE"
    );
    for (const { lote, distancia } of VIZINHOS) {
      pintarChao(lote, "#F6F6F3");
      pintarChao(
        lote,
        CORES.regular,
        trecho(alcance, distancia - 4, distancia) *
          misturar(1, 0.45, distancia / RAIO_DO_ESTUDO)
      );
    }
    pintarChao(QUADRA_DO_MEIO, "#FFFFFF");
    maquete.contornar(
      noChao([...QUADRA_DO_MEIO, QUADRA_DO_MEIO[0]]),
      CORES.cobalto,
      maquete.espessuraDoFio() * 1.6
    );

    const novas = ARVORES_NOVAS.map((arvore, i) => ({
      ...arvore,
      raio:
        arvore.raio * trecho(tempo, 3.4 + i * 0.1, 4 + i * 0.1, chegada),
    })).filter(({ raio }) => raio > 0);
    maquete.desenharSombras({
      casas: subida
        ? [
            ...casas,
            criarSombraDePredio(
              EMPREENDIMENTO,
              TOTAL_DE_ANDARES * ALTURA_DO_ANDAR * subida - 1
            ),
          ]
        : casas,
      arvores: novas,
    });

    const carros = CARROS.map(({ de, velocidade, y }) => {
      const x = de + tempo * velocidade;
      return { x, y };
    }).filter(({ x }) => Math.abs(x) < MEIA_LARGURA - 2);
    pintarDoFundoParaFrente(maquete, [
      ...criarPecasDeCasas(maquete, casas),
      ...criarPecasDeArvores(maquete, novas),
      ...carros.map(({ x, y }) => ({
        ponto: [x, y] as Ponto,
        desenhar: () => desenharCarro(maquete, x, y + 1),
      })),
      {
        ponto: CENTRO,
        desenhar: () =>
          desenharPredio(maquete, EMPREENDIMENTO, {
            andares: TOTAL_DE_ANDARES,
            alturaDoAndar: ALTURA_DO_ANDAR,
            subida,
          }),
      },
    ]);

    desenharFolhaPresa(
      maquete,
      {
        ponto: [23, -3],
        pe: 4,
        nivel: 8.4,
        surgiu: trecho(tempo, 1.2, 1.9, chegada),
        largura: 10,
        larguraMinima: 46,
      },
      (folha) =>
        desenharListaConferida(
          maquete,
          folha,
          [2.6, 3.5, 4.4].map((inicio) => trecho(tempo, inicio, inicio + 0.5))
        )
    );
  },
};
