import {
  chegada,
  criarCasa,
  trecho,
  type Arvore,
} from "@/lib/casos-imovel/geometria";
import type { RGB } from "@/lib/casos-imovel/maquete";
import { misturar } from "@/lib/cena-terreno/matematica";
import type { CenaCabecalho } from "../../cena";
import { criarRetangulo, desenharVolume, elevar } from "../../volumes";
import { criarVista, desenharCarro } from "../pecas";
import { SOMBRA_CLARA } from "../relevo";

const MEIA_LARGURA = 26;
const MEIA_PROFUNDIDADE = 14;
const INICIO_DA_RUA = -1;
const FIM_DA_RUA = 10;

interface Camada {
  nome: string;
  /** Até onde a camada chega: cada uma para antes da de baixo, como um corte em degraus. */
  ate: number;
  altura: number;
  corTopo: string;
  faceClara: RGB;
  faceEscura: RGB;
}

const CAMADAS: Camada[] = [
  {
    nome: "Sub-base",
    ate: -16,
    altura: 1,
    corTopo: "#E6E1D5",
    faceClara: [226, 218, 200],
    faceEscura: [190, 180, 160],
  },
  {
    nome: "Base",
    ate: -4,
    altura: 1,
    corTopo: "#D5DBF0",
    faceClara: [200, 208, 236],
    faceEscura: [150, 162, 210],
  },
  {
    nome: "Asfalto",
    ate: 8,
    altura: 0.7,
    corTopo: "#4A5178",
    faceClara: [70, 78, 120],
    faceEscura: [40, 46, 84],
  },
];
const ALTURA_PRONTA = CAMADAS.reduce((soma, { altura }) => soma + altura, 0);
const instanteDaCamada = (indice: number) => 0.5 + indice * 1.05;

const casas = [
  criarCasa({ x: -14, y: -8.6, largura: 9, profundidade: 6.4, giro: 0.02, altura: 3.2 }),
  criarCasa({ x: 3, y: -8.8, largura: 8.4, profundidade: 6.2, giro: -0.02, altura: 4.8 }),
  criarCasa({ x: 18, y: -8.6, largura: 8.6, profundidade: 6.4, giro: 0.03, altura: 3.2 }),
];
const arvores: Arvore[] = [
  { x: -22.6, y: -8, raio: 1.7 },
  { x: -5.6, y: -9.6, raio: 1.8 },
  { x: 10.8, y: -9, raio: 1.6 },
  { x: -5.2, y: -5, raio: 1.2 },
];

/** A rua em corte: cada camada é lançada sobre a anterior até o asfalto receber o carro. */
export const pavimentacao: CenaCabecalho = {
  duracao: 5.6,
  calcularVista: criarVista({ largura: 64, inclinacao: 0.62, descida: 0.6 }),
  desenhar(maquete, tempo) {
    const { pintarChao, projetar } = maquete;
    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE, SOMBRA_CLARA);
    pintarChao(
      criarRetangulo(-MEIA_LARGURA, -4.4, MEIA_LARGURA, INICIO_DA_RUA),
      "#FFFFFF"
    );
    pintarChao(
      criarRetangulo(-MEIA_LARGURA, INICIO_DA_RUA, MEIA_LARGURA, FIM_DA_RUA),
      "#DAD3C2"
    );
    maquete.desenharSombras({ casas, arvores });
    maquete.desenharObjetos({ casas, arvores });

    let base = 0;
    CAMADAS.forEach((camada, i) => {
      const inicio = instanteDaCamada(i);
      const avanco = misturar(
        MEIA_LARGURA,
        camada.ate,
        trecho(tempo, inicio, inicio + 1.1)
      );
      if (MEIA_LARGURA - avanco > 0.05) {
        desenharVolume(
          maquete,
          [criarRetangulo(avanco, INICIO_DA_RUA, MEIA_LARGURA, FIM_DA_RUA)],
          { ...camada, base }
        );
      }
      base += camada.altura;
      maquete.escreverMedida(
        camada.nome,
        projetar(camada.ate + 5.6, FIM_DA_RUA + 2.6),
        trecho(tempo, inicio + 0.7, inicio + 1.1)
      );
    });
    maquete.escreverMedida(
      "Solo",
      projetar(-21, FIM_DA_RUA + 2.6),
      trecho(tempo, 0.1, 0.5)
    );

    const eixo = (INICIO_DA_RUA + FIM_DA_RUA) / 2;
    elevar(maquete, ALTURA_PRONTA, () => {
      const pintura = trecho(tempo, 3.7, 4.2);
      for (let x = 9.4; x < MEIA_LARGURA; x += 4.2) {
        pintarChao(
          criarRetangulo(x, eixo - 0.2, x + 2.2, eixo + 0.2),
          "#FFFFFF",
          pintura
        );
      }
      const chegou = trecho(tempo, 4, 5.3, chegada);
      maquete.comOpacidade(trecho(tempo, 4, 4.3), () =>
        desenharCarro(maquete, misturar(26, 15, chegou), eixo + 2.7)
      );
    });
  },
};
