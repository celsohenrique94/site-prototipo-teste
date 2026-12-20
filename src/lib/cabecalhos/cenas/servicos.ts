import {
  chegada,
  criarCasa,
  fechar,
  trecho,
  type Poligono,
} from "@/lib/casos-imovel/geometria";
import { CORES, type Maquete } from "@/lib/casos-imovel/maquete";
import { misturar } from "@/lib/cena-terreno/matematica";
import type { CenaCabecalho } from "../cena";
import {
  LOTE,
  arvores,
  casas,
  desenharMedicaoDoLote,
  desenharQuadra,
  desenharVizinhanca,
} from "../quadra";
import { criarRetangulo, desenharVolume } from "../volumes";

const ESQUERDA = -8.4;
const FUNDO = -7.6;
const DIREITA = 6.6;
const FRENTE = 5.4;
const ALTURA_DO_PISO = 3.5;
const TOTAL_DE_PISOS = 3;
const INICIO_DA_OBRA = 5.3;

const PLANTA = criarRetangulo(ESQUERDA, FUNDO, DIREITA, FRENTE);
const LAJE = criarRetangulo(
  ESQUERDA - 0.35,
  FUNDO - 0.35,
  DIREITA + 0.35,
  FRENTE + 0.35
);
const CAIXA_DAGUA = criarRetangulo(-3, -4.6, 2, 0);
const PAREDES_DA_PLANTA: Poligono[] = [
  [
    [ESQUERDA, -1],
    [DIREITA, -1],
  ],
  [
    [-1.2, FUNDO],
    [-1.2, FRENTE],
  ],
  [
    [-5, -1],
    [-5, FRENTE],
  ],
  [
    [2.8, FUNDO],
    [2.8, -1],
  ],
];
const ESTACIONAMENTO = criarRetangulo(7.6, -13, 13, 13);
const VAGAS = Array.from({ length: 6 }, (_, i): Poligono => {
  const y = -9 + i * 3.4;
  return [
    [7.6, y],
    [13, y],
  ];
});

function desenharJanelas(maquete: Maquete, piso: number) {
  const { projetar, pintarForma } = maquete;
  const peitoril = piso + 1;
  const verga = piso + 2.7;
  for (let i = 0; i < 5; i++) {
    const x = ESQUERDA + 1.1 + i * 2.75;
    pintarForma(
      [
        projetar(x, FRENTE, peitoril),
        projetar(x + 1.8, FRENTE, peitoril),
        projetar(x + 1.8, FRENTE, verga),
        projetar(x, FRENTE, verga),
      ],
      "rgba(29,39,122,.34)"
    );
  }
  for (let i = 0; i < 4; i++) {
    const y = FUNDO + 1.2 + i * 3;
    pintarForma(
      [
        projetar(ESQUERDA, y, peitoril),
        projetar(ESQUERDA, y + 1.9, peitoril),
        projetar(ESQUERDA, y + 1.9, verga),
        projetar(ESQUERDA, y, verga),
      ],
      "rgba(29,39,122,.2)"
    );
  }
}

function desenharPredio(maquete: Maquete, tempo: number) {
  for (let i = 0; i < TOTAL_DE_PISOS; i++) {
    const inicio = INICIO_DA_OBRA + i * 0.55;
    const pronto = trecho(tempo, inicio, inicio + 0.8);
    const piso = i * ALTURA_DO_PISO;
    desenharVolume(maquete, [PLANTA], {
      base: piso,
      altura: ALTURA_DO_PISO * pronto,
      corTopo: "#F7F8FC",
    });
    if (pronto < 0.98) continue;
    desenharJanelas(maquete, piso);
    desenharVolume(maquete, [LAJE], {
      base: piso + ALTURA_DO_PISO - 0.3,
      altura: 0.42,
      corTopo: "#FFFFFF",
    });
  }
  desenharVolume(maquete, [CAIXA_DAGUA], {
    base: TOTAL_DE_PISOS * ALTURA_DO_PISO + 0.12,
    altura: 1.9 * trecho(tempo, INICIO_DA_OBRA + 1.9, INICIO_DA_OBRA + 2.4),
    corTopo: "#FFFFFF",
  });
}

/** O mesmo lote medido, projetado, construído e registrado. */
export const servicos: CenaCabecalho = {
  duracao: 10.4,
  fins: [2.6, 5, 7.9, 10.4],
  calcularVista(tempo, compacta) {
    const doAlto = trecho(tempo, 2.5, 3.7) - trecho(tempo, 4.9, 6.1);
    const recuo = trecho(tempo, 5.2, 7.4);
    return {
      giro: -0.42,
      inclinacao: 0.74 + 0.4 * doAlto,
      largura: misturar(compacta ? 60 : 84, compacta ? 72 : 92, recuo),
      foco: [0, 0],
      descida: misturar(compacta ? 2 : 0, compacta ? 8 : 7.5, recuo),
    };
  },
  desenhar(maquete, tempo) {
    const { camera, noChao, tracar } = maquete;
    const fio = maquete.espessuraDoFio();
    const construido = trecho(tempo, 5.2, 7.2);
    const regular = trecho(tempo, 8.1, 8.9);

    desenharQuadra(maquete);
    maquete.pintarChao(LOTE, CORES.regular, regular);
    maquete.pintarChao(
      ESTACIONAMENTO,
      "#DDE1EE",
      trecho(tempo, 4, 4.6) * (1 - regular * 0.6)
    );

    const predioParaSombra = criarCasa({
      x: (ESQUERDA + DIREITA) / 2,
      y: (FUNDO + FRENTE) / 2,
      largura: DIREITA - ESQUERDA,
      profundidade: FRENTE - FUNDO,
      giro: 0,
      altura: TOTAL_DE_PISOS * ALTURA_DO_PISO * construido - 1,
    });
    maquete.desenharSombras({
      casas: construido ? [...casas, predioParaSombra] : casas,
      arvores,
    });

    tracar(
      noChao(fechar(LOTE)),
      trecho(tempo, 2.6, 3.8),
      CORES.cobalto,
      fio * 1.4
    );
    maquete.comOpacidade(1 - trecho(tempo, 5.4, 6.4), () => {
      tracar(
        noChao(fechar(PLANTA)),
        trecho(tempo, 3.1, 4.2),
        CORES.cobalto,
        fio * 1.6
      );
      PAREDES_DA_PLANTA.forEach((parede, i) => {
        const inicio = 3.7 + i * 0.12;
        tracar(
          noChao(parede),
          trecho(tempo, inicio, inicio + 0.6),
          CORES.cobalto,
          fio
        );
      });
    });
    VAGAS.forEach((vaga, i) => {
      const inicio = 4 + i * 0.08;
      tracar(
        noChao(vaga),
        trecho(tempo, inicio, inicio + 0.5),
        CORES.cobalto,
        fio * 0.8
      );
    });

    desenharVizinhanca(maquete, [0, 0], () => desenharPredio(maquete, tempo));
    desenharMedicaoDoLote(maquete, tempo, 0.5, 1 - trecho(tempo, 2.8, 3.5));
    maquete.desenharFicha({
      lote: LOTE,
      posicao: [-0.6, -2],
      base: 13,
      chegou: trecho(tempo, 8.5, 9.6, chegada),
      largura: Math.max(46, camera.escala * 7),
    });
  },
};
