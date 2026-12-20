import {
  chegada,
  criarCasa,
  fechar,
  trecho,
  type Arvore,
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
  desenharFolhaPresa,
  desenharListaConferida,
  desenharPredio,
  pintarDoFundoParaFrente,
  tracejarVolume,
  type Retangulo,
} from "../pecas";
import { SOMBRA_CLARA } from "../relevo";

const MEIA_LARGURA = 26;
const MEIA_PROFUNDIDADE = 16;
const ALTURA_DO_ANDAR = 3.2;

const LOTE = criarRetangulo(-12, -13, 10, 10.4);
/** Até onde a lei deixa construir: os recuos em volta e a altura máxima. */
const PERMITIDO: Retangulo = [-8, -9, 6, 5.6];
const ALTURA_PERMITIDA = 3 * ALTURA_DO_ANDAR;
const ANDARES_DO_PEDIDO = 4;
const EXCESSO = 3;

const casas = [
  criarCasa({ x: -19.6, y: -2, largura: 8, profundidade: 9, giro: 0.03, altura: 3.2 }),
  criarCasa({ x: 18.6, y: -8, largura: 9, profundidade: 8, giro: -0.03, altura: 3.2 }),
];
const arvores: Arvore[] = [
  { x: -18, y: 7.6, raio: 1.6 },
  { x: -20.6, y: -12, raio: 1.8 },
  { x: 22.6, y: 7.4, raio: 1.7 },
  { x: 13.4, y: 1, raio: 1.4 },
];

/** O projeto é conferido contra a lei antes do protocolo: o que passava do limite é ajustado. */
export const aprovacaoDeProjetos: CenaCabecalho = {
  duracao: 5.4,
  calcularVista: criarVista({ largura: 66, inclinacao: 0.66, descida: 3.6 }),
  desenhar(maquete, tempo) {
    const { noChao, pintarChao, projetar } = maquete;
    const fio = maquete.espessuraDoFio();
    const ajustado = trecho(tempo, 2.4, 3.5);
    const sobra = EXCESSO * (1 - ajustado);
    const predio: Retangulo = [
      PERMITIDO[0] - sobra,
      PERMITIDO[1] - sobra,
      PERMITIDO[2] + sobra,
      PERMITIDO[3] + sobra,
    ];
    const andares = misturar(ANDARES_DO_PEDIDO, 3, ajustado);
    const subida = trecho(tempo, 1.2, 2);
    const conforme = trecho(tempo, 4.2, 4.9);

    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE, SOMBRA_CLARA);
    pintarChao(
      criarRetangulo(-MEIA_LARGURA, 11.6, MEIA_LARGURA, MEIA_PROFUNDIDADE),
      CORES.rua
    );
    pintarChao(LOTE, "#FFFFFF");
    pintarChao(LOTE, CORES.regular, conforme);
    maquete.contornar(noChao(fechar(LOTE)), CORES.cobalto, fio * 1.5);

    maquete.desenharSombras({
      casas: subida
        ? [
            ...casas,
            criarSombraDePredio(predio, andares * ALTURA_DO_ANDAR * subida - 1),
          ]
        : casas,
      arvores,
    });
    pintarDoFundoParaFrente(maquete, [
      ...criarPecasDeCasas(maquete, casas),
      ...criarPecasDeArvores(maquete, arvores),
      {
        ponto: [0, -2],
        desenhar: () =>
          desenharPredio(maquete, predio, {
            andares: ANDARES_DO_PEDIDO,
            alturaDoAndar: ALTURA_DO_ANDAR,
            subida: (subida * andares) / ANDARES_DO_PEDIDO,
          }),
      },
    ]);

    maquete.comOpacidade(
      trecho(tempo, 0.3, 1) * (1 - conforme * 0.7),
      () => tracejarVolume(maquete, PERMITIDO, ALTURA_PERMITIDA)
    );
    const limites = trecho(tempo, 0.7, 1.2) * (1 - trecho(tempo, 4, 4.5));
    maquete.escreverMedida("Recuo", projetar(-1, 8.2), limites);
    maquete.escreverMedida(
      "Altura máxima",
      projetar(PERMITIDO[0], PERMITIDO[1], ALTURA_PERMITIDA + 5.2),
      limites
    );

    desenharFolhaPresa(
      maquete,
      {
        ponto: [18, 5],
        nivel: 5,
        surgiu: trecho(tempo, 0.4, 1.1, chegada),
        largura: 9.5,
      },
      (folha) =>
        desenharListaConferida(
          maquete,
          folha,
          [0, 1, 2].map((i) => trecho(tempo, 3.5 + i * 0.35, 3.9 + i * 0.35))
        )
    );
  },
};
