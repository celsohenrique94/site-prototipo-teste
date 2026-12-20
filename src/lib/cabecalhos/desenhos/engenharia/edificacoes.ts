import {
  chegada,
  criarCasa,
  fechar,
  trecho,
  type Arvore,
  type Ponto,
} from "@/lib/casos-imovel/geometria";
import { CORES, type Maquete } from "@/lib/casos-imovel/maquete";
import type { CenaCabecalho } from "../../cena";
import { criarRetangulo } from "../../volumes";
import {
  criarPecasDeArvores,
  criarSombraDePredio,
  criarVista,
  desenharPredio,
  pintarDoFundoParaFrente,
  type Retangulo,
} from "../pecas";
import { SOMBRA_CLARA } from "../relevo";

const MEIA_LARGURA = 31;
const MEIA_PROFUNDIDADE = 15;

const CASA = { x: -22, y: -2.4, largura: 8.4, profundidade: 8.4, giro: 0, altura: 3.2 };
/** Ampliação: entra depois, encostada na casa que já existe. */
const AMPLIACAO = { x: -14.9, y: -0.4, largura: 5.8, profundidade: 4.6, giro: 0, altura: 2.6 };
const COMERCIAL: Retangulo = [-7, -8, 4.4, 2];
const ANDARES = 4;
const GALPAO = { x: 18.4, y: -2.6, largura: 19, profundidade: 11, giro: 0, altura: 5 };

const TERRENOS: { nome: string; area: Retangulo }[] = [
  { nome: "Residencial", area: [-29.4, -12, -11, 6] },
  { nome: "Comercial", area: [-10.2, -12, 7.2, 6] },
  { nome: "Industrial", area: [8, -12, 29.4, 6] },
];
const arvores: Arvore[] = [
  { x: -27.4, y: -9, raio: 1.5 },
  { x: -14, y: -9.4, raio: 1.6 },
  { x: -8.4, y: 4.2, raio: 1.1 },
  { x: 5.8, y: -10, raio: 1.4 },
];

function desenharPortoes(maquete: Maquete) {
  const { projetar, pintarForma } = maquete;
  const frente = GALPAO.y + GALPAO.profundidade / 2;
  for (const x of [11.4, 16.6, 21.8]) {
    const canto = (dx: number, z: number) => projetar(x + dx, frente, z);
    pintarForma(
      [canto(0, 0), canto(3.6, 0), canto(3.6, 3.4), canto(0, 3.4)],
      "rgba(29,39,122,.3)"
    );
  }
}

function desenharPorta(maquete: Maquete) {
  const { projetar, pintarForma } = maquete;
  const frente = CASA.y + CASA.profundidade / 2;
  const abertura = (x: number, largura: number, de: number, ate: number) =>
    pintarForma(
      [
        projetar(x, frente, de),
        projetar(x + largura, frente, de),
        projetar(x + largura, frente, ate),
        projetar(x, frente, ate),
      ],
      "rgba(29,39,122,.34)"
    );
  abertura(-25.2, 2, 1, 2.4);
  abertura(-21.4, 1.4, 0, 2.4);
}

/** Casa, prédio comercial e galpão sobem lado a lado; a casa ainda ganha uma ampliação. */
export const edificacoes: CenaCabecalho = {
  duracao: 5.4,
  calcularVista: criarVista({
    largura: 76,
    giro: -0.34,
    inclinacao: 0.66,
    descida: 3.2,
  }),
  desenhar(maquete, tempo) {
    const { noChao, pintarChao, tracar } = maquete;
    const fio = maquete.espessuraDoFio();
    const casa = trecho(tempo, 0.8, 1.8);
    const comercial = trecho(tempo, 1.4, 3);
    const galpao = trecho(tempo, 2.2, 3.4);
    const ampliacao = trecho(tempo, 3.7, 4.6, chegada);
    const erguer = (medidas: typeof CASA, subida: number) =>
      criarCasa({ ...medidas, altura: medidas.altura * subida });

    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE, SOMBRA_CLARA);
    TERRENOS.forEach(({ nome, area }, i) => {
      pintarChao(criarRetangulo(...area), "#FFFFFF");
      tracar(
        noChao(fechar(criarRetangulo(...area))),
        trecho(tempo, 0.1 + i * 0.3, 0.9 + i * 0.3),
        CORES.cobalto,
        fio * 1.4
      );
      maquete.escreverNoChao(
        nome,
        [(area[0] + area[2]) / 2, 9.6],
        2.5,
        trecho(tempo, 0.8 + i * 0.6, 1.3 + i * 0.6)
      );
    });

    const deCasas = [
      { medidas: CASA, subida: casa },
      { medidas: AMPLIACAO, subida: ampliacao },
      { medidas: GALPAO, subida: galpao },
    ].filter(({ subida }) => subida > 0);
    maquete.desenharSombras({
      casas: [
        ...deCasas.map(({ medidas, subida }) => erguer(medidas, subida)),
        ...(comercial
          ? [criarSombraDePredio(COMERCIAL, ANDARES * 3.2 * comercial - 1)]
          : []),
      ],
      arvores,
    });
    pintarDoFundoParaFrente(maquete, [
      ...criarPecasDeArvores(maquete, arvores),
      ...deCasas.map(({ medidas, subida }) => ({
        ponto: [medidas.x, medidas.y] as Ponto,
        desenhar: () =>
          maquete.comOpacidade(Math.min(1, subida * 3), () => {
            maquete.desenharObjetos({
              casas: [erguer(medidas, subida)],
              arvores: [],
            });
            if (subida < 1) return;
            if (medidas === GALPAO) desenharPortoes(maquete);
            if (medidas === CASA) desenharPorta(maquete);
          }),
      })),
      {
        ponto: [-1.3, -3],
        desenhar: () =>
          desenharPredio(maquete, COMERCIAL, {
            andares: ANDARES,
            subida: comercial,
          }),
      },
    ]);
  },
};
