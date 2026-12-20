import {
  chegada,
  criarCasa,
  formatarNumero,
  trecho,
  type Arvore,
} from "@/lib/casos-imovel/geometria";
import { CORES } from "@/lib/casos-imovel/maquete";
import { misturar } from "@/lib/cena-terreno/matematica";
import type { CenaCabecalho } from "../../cena";
import {
  calcularEspessuraDaMedicao,
  criarRetangulo,
  desenharVolume,
} from "../../volumes";
import {
  criarPecasDeArvores,
  criarPecasDeCasas,
  criarVista,
  desenharFolhaPresa,
  desenharListaConferida,
  pintarDoFundoParaFrente,
} from "../pecas";
import { SOMBRA_CLARA } from "../relevo";

const MEIA_LARGURA = 26;
const MEIA_PROFUNDIDADE = 15;
const FUNDO_DA_RUA = 1;
const FRENTE_DA_RUA = 9;
const ALTURA_DO_PAVIMENTO = 0.7;
const COMPRIMENTO = 12;
const TOTAL_DE_TRECHOS = 4;
const DURACAO_DO_TRECHO = 1.05;

const casas = [
  criarCasa({ x: -18, y: -7, largura: 8.6, profundidade: 7, giro: 0.02, altura: 3.2 }),
  criarCasa({ x: -4.6, y: -7.4, largura: 8, profundidade: 6.6, giro: -0.03, altura: 3 }),
];
const arvores: Arvore[] = [
  { x: -11.4, y: -10, raio: 1.6 },
  { x: -24, y: -11, raio: 1.4 },
  { x: 3.4, y: -11, raio: 1.7 },
  { x: 23, y: -11.4, raio: 1.6 },
  { x: 5, y: -4, raio: 1.2 },
];

/** Cada trecho executado é medido no local, e só então entra na folha de medição. */
export const medicaoDeServicos: CenaCabecalho = {
  duracao: 5.6,
  calcularVista: criarVista({ largura: 64, inclinacao: 0.68, descida: 5 }),
  desenhar(maquete, tempo) {
    const { noChao, pintarChao, projetar } = maquete;
    const espessura = calcularEspessuraDaMedicao(maquete);
    const etapas = Array.from({ length: TOTAL_DE_TRECHOS }, (_, i) => {
      const inicio = 0.4 + i * DURACAO_DO_TRECHO;
      const x = -24 + i * COMPRIMENTO;
      return {
        x,
        executado: trecho(tempo, inicio, inicio + 0.7),
        medido: trecho(tempo, inicio + 0.6, inicio + 1.05),
        anotado: trecho(tempo, inicio + 1, inicio + 1.4),
      };
    });

    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE, SOMBRA_CLARA);
    pintarChao(
      criarRetangulo(-MEIA_LARGURA, -1.6, MEIA_LARGURA, FUNDO_DA_RUA),
      "#FFFFFF"
    );
    pintarChao(
      criarRetangulo(
        -MEIA_LARGURA,
        FUNDO_DA_RUA,
        MEIA_LARGURA,
        FRENTE_DA_RUA
      ),
      CORES.terraBatida
    );
    maquete.desenharSombras({ casas, arvores });
    pintarDoFundoParaFrente(maquete, [
      ...criarPecasDeCasas(maquete, casas),
      ...criarPecasDeArvores(maquete, arvores),
    ]);

    // O trecho da direita está mais longe de quem olha.
    for (const { x, executado, anotado } of [...etapas].reverse()) {
      if (!executado) continue;
      const cor = [221, 225, 238].map((canal, i) =>
        Math.round(misturar(canal, [195, 205, 247][i], anotado))
      );
      desenharVolume(
        maquete,
        [
          criarRetangulo(
            x,
            FUNDO_DA_RUA,
            x + COMPRIMENTO * executado,
            FRENTE_DA_RUA
          ),
        ],
        {
          base: 0,
          altura: ALTURA_DO_PAVIMENTO,
          corTopo: `rgb(${cor.join(",")})`,
        }
      );
    }

    for (const { x, medido } of etapas) {
      const linha = noChao(
        [
          [x + 0.3, FRENTE_DA_RUA],
          [x + COMPRIMENTO - 0.3, FRENTE_DA_RUA],
        ],
        ALTURA_DO_PAVIMENTO
      );
      maquete.tracar(linha, medido, CORES.campo, espessura * 1.2);
      for (const ponta of [x + 0.3, x + COMPRIMENTO - 0.3]) {
        const altura = 1.6 * trecho(medido, 0, 0.4);
        if (!altura) continue;
        maquete.contornar(
          [
            projetar(ponta, FRENTE_DA_RUA, ALTURA_DO_PAVIMENTO),
            projetar(ponta, FRENTE_DA_RUA, ALTURA_DO_PAVIMENTO + altura),
          ],
          CORES.campo,
          espessura * 1.2
        );
      }
      maquete.escreverMedida(
        `${formatarNumero(COMPRIMENTO)} m`,
        projetar(x + COMPRIMENTO / 2, FRENTE_DA_RUA + 2.8),
        medido
      );
    }

    desenharFolhaPresa(
      maquete,
      {
        ponto: [14.5, -6],
        nivel: 2.6,
        surgiu: trecho(tempo, 0.1, 0.8, chegada),
        largura: 12,
        larguraMinima: 62,
        proporcao: 1.2,
      },
      (folha) =>
        desenharListaConferida(
          maquete,
          folha,
          etapas.map(({ anotado }) => anotado),
          0.14
        )
    );
  },
};
