import {
  chegada,
  criarSorteio,
  formatarNumero,
  fechar,
  plantarArvores,
  trecho,
  type Poligono,
  type Ponto,
} from "@/lib/casos-imovel/geometria";
import { CORES } from "@/lib/casos-imovel/maquete";
import type { CenaCabecalho } from "../../cena";
import {
  calcularEspessuraDaMedicao,
  calcularProximidade,
  criarRetangulo,
  desenharVolume,
} from "../../volumes";
import { SOMBRA_CLARA } from "../relevo";

const MEIA_LARGURA = 28;
const MEIA_PROFUNDIDADE = 17;
const EIXOS_X = [-14, -4, 6, 14];
const EIXOS_Y = [-8, 0, 8];
const SOBRA_DA_LINHA = 3;

const CANTEIRO = criarRetangulo(-20, -13, 20, 13);
const PLANTA = criarRetangulo(
  EIXOS_X[0],
  EIXOS_Y[0],
  EIXOS_X[3],
  EIXOS_Y[2]
);
/** Divisões internas do projeto, para a planta ser reconhecida como planta. */
const PAREDES: Poligono[] = [
  ...EIXOS_X.slice(1, 3).map((x): Poligono => [
    [x, EIXOS_Y[0]],
    [x, EIXOS_Y[2]],
  ]),
  [
    [EIXOS_X[0], 0],
    [EIXOS_X[3], 0],
  ],
];
const LINHAS: Poligono[] = [
  ...EIXOS_X.map((x): Poligono => [
    [x, EIXOS_Y[0] - SOBRA_DA_LINHA],
    [x, EIXOS_Y[2] + SOBRA_DA_LINHA],
  ]),
  ...EIXOS_Y.map((y): Poligono => [
    [EIXOS_X[0] - SOBRA_DA_LINHA, y],
    [EIXOS_X[3] + SOBRA_DA_LINHA, y],
  ]),
];
const CRUZAMENTOS = EIXOS_Y.flatMap((y) => EIXOS_X.map((x): Ponto => [x, y]));

const arvores = plantarArvores({
  sorte: criarSorteio(8),
  quantidade: 18,
  meiaLargura: MEIA_LARGURA,
  meiaProfundidade: MEIA_PROFUNDIDADE,
  casas: [],
  ocupado: (x, y) => Math.abs(x) < 21.5 && Math.abs(y) < 14.5,
});

/** O projeto sai do papel para o chão: os eixos são marcados e cada fundação nasce no cruzamento. */
export const locacao: CenaCabecalho = {
  duracao: 5.4,
  calcularVista: () => ({
    giro: -0.4,
    inclinacao: 0.74,
    largura: 76,
    foco: [0, 0],
    descida: 1.4,
  }),
  desenhar(maquete, tempo) {
    const { ctx, noChao, projetar, contornar, tracar } = maquete;
    const fio = maquete.espessuraDoFio();
    const espessura = calcularEspessuraDaMedicao(maquete);

    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE, SOMBRA_CLARA);
    maquete.pintarChao(CANTEIRO, CORES.terraBatida);

    const projeto = trecho(tempo, 0.1, 0.8);
    const firmado = trecho(tempo, 4.2, 4.9);
    maquete.comOpacidade(projeto, () => {
      maquete.pintarChao(PLANTA, "#FFFFFF", 0.35 + firmado * 0.45);
      ctx.save();
      if (firmado < 1) ctx.setLineDash([fio * 3.4, fio * 3]);
      for (const linha of [fechar(PLANTA), ...PAREDES]) {
        contornar(noChao(linha), CORES.cobalto, fio * (1 + firmado * 0.8));
      }
      ctx.restore();
    });

    maquete.desenharSombras({ casas: [], arvores });
    const doFundo = (y: number) => y < 0;
    maquete.desenharObjetos({
      casas: [],
      arvores: arvores.filter(({ y }) => doFundo(y)),
    });

    LINHAS.forEach((linha, i) => {
      const inicio = 1 + i * 0.16;
      maquete.comOpacidade(1 - firmado, () =>
        tracar(
          noChao(linha, 0.9),
          trecho(tempo, inicio, inicio + 0.7),
          CORES.campo,
          espessura * 0.75
        )
      );
      for (const ponta of linha) {
        const cravada = trecho(tempo, inicio - 0.2, inicio + 0.2, chegada);
        if (!cravada) continue;
        contornar(
          [projetar(...ponta), projetar(...ponta, 1.7 * cravada)],
          CORES.campo,
          espessura * 1.3
        );
      }
    });

    [...CRUZAMENTOS]
      .sort(
        (a, b) =>
          calcularProximidade(maquete, a) - calcularProximidade(maquete, b)
      )
      .forEach(([x, y]) => {
        const inicio = 2.7 + ((x + 14) / 28) * 0.9;
        desenharVolume(
          maquete,
          [criarRetangulo(x - 1.3, y - 1.3, x + 1.3, y + 1.3)],
          {
            base: 0,
            altura: 1.1 * trecho(tempo, inicio, inicio + 0.5, chegada),
            corTopo: "#FFFFFF",
          }
        );
      });

    maquete.desenharObjetos({
      casas: [],
      arvores: arvores.filter(({ y }) => !doFundo(y)),
    });

    const frente = EIXOS_Y[2] + SOBRA_DA_LINHA;
    EIXOS_X.slice(1).forEach((x, i) =>
      maquete.escreverMedida(
        `${formatarNumero(x - EIXOS_X[i])} m`,
        projetar((x + EIXOS_X[i]) / 2, frente, 0.9),
        trecho(tempo, 4.4 + i * 0.15, 4.9 + i * 0.15)
      )
    );
  },
};
