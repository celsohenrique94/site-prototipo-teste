import {
  chegada,
  criarCasa,
  criarMuro,
  criarSorteio,
  fechar,
  plantarArvores,
  trecho,
  type Arvore,
  type Ponto,
} from "@/lib/casos-imovel/geometria";
import { CORES, type Maquete } from "@/lib/casos-imovel/maquete";
import {
  calcularEspessuraDaMedicao,
  calcularProximidade,
  criarRetangulo,
} from "./volumes";

const MEIA_LARGURA = 92;
const MEIA_PROFUNDIDADE = 66;
const FUNDO_DOS_LOTES = -13;
const FRENTE_DOS_LOTES = 13;
const FUNDO_DA_QUADRA = -40;

export const LOTE = criarRetangulo(-13, FUNDO_DOS_LOTES, 13, FRENTE_DOS_LOTES);

/** x, y, largura, profundidade, giro e altura de cada casa vizinha. */
const MEDIDAS_DAS_CASAS = [
  [-70, 3, 8.8, 9, -0.04, 3],
  [-53, 3, 8.4, 9, 0.04, 3],
  [-38, 2, 9, 8.6, -0.05, 5.2],
  [-21.5, 3, 8.6, 9.4, 0.03, 3],
  [22, 2.4, 8.8, 9, -0.03, 3],
  [38.5, 3.4, 8.6, 9, 0.05, 3],
  [54, 2, 8.6, 8.8, -0.04, 5.2],
  [70.5, 3, 8.8, 9, 0.04, 3],

  [-66, -24, 8.8, 7.4, -0.03, 3],
  [-46, -24, 9, 7.4, 0.04, 3],
  [-28, -25, 8.6, 7.4, -0.05, 5],
  [-8, -24.4, 9, 7, 0.03, 3],
  [11, -25, 8.8, 7.2, -0.04, 3],
  [30, -24, 9, 7.6, 0.05, 5.2],
  [49, -25, 8.6, 7.4, 0.02, 3],
  [67, -25, 9, 7.4, 0.04, 3],

  [-58, -51, 9, 7.4, 0.04, 3],
  [-38, -50, 8.8, 7.6, -0.05, 3],
  [-17, -51, 9, 7.2, 0.03, 5.2],
  [4, -50, 8.6, 7.4, -0.03, 3],
  [25, -51, 9, 7.4, 0.04, 3],
  [46, -50, 8.8, 7.6, -0.04, 3],

  [-65, 33, 8.8, 7.4, -0.03, 3],
  [-44, 33, 9, 7.4, 0.03, 3],
  [-24, 33.4, 8.8, 7.2, -0.04, 3],
  [-3, 33, 9, 7, 0.04, 3],
  [18, 33.4, 8.6, 7.4, -0.03, 5],
  [40, 33, 9, 7.2, 0.04, 3],
  [61, 33.4, 9, 7.4, 0.04, 3],
];

export const casas = MEDIDAS_DAS_CASAS.map(
  ([x, y, largura, profundidade, giro, altura]) =>
    criarCasa({ x, y, largura, profundidade, giro, altura })
);

const DIVISAS_DA_FRENTE = [-62, -46, -30, -13, 13, 30.5, 46, 62];
const DIVISAS_DO_FUNDO = [-56, -37, -18, 1.5, 20.5, 39.5, 58];

const criarLotes = (divisas: number[], fundo: number, frente: number) =>
  divisas
    .slice(0, -1)
    .map((inicio, i) => criarRetangulo(inicio, fundo, divisas[i + 1], frente));

export const LOTES_VIZINHOS = [
  ...criarLotes(DIVISAS_DO_FUNDO, FUNDO_DA_QUADRA, FUNDO_DOS_LOTES),
  ...criarLotes(DIVISAS_DA_FRENTE, FUNDO_DOS_LOTES, FRENTE_DOS_LOTES).filter(
    ([[inicio]]) => inicio !== LOTE[0][0]
  ),
];

const muros = [
  ...DIVISAS_DA_FRENTE.flatMap((x) =>
    criarMuro([x, FUNDO_DOS_LOTES], [x, FRENTE_DOS_LOTES])
  ),
  ...DIVISAS_DO_FUNDO.flatMap((x) =>
    criarMuro([x, FUNDO_DOS_LOTES], [x, FUNDO_DA_QUADRA])
  ),
  ...[FUNDO_DOS_LOTES, FUNDO_DA_QUADRA].flatMap((y) =>
    criarMuro([-MEIA_LARGURA, y], [MEIA_LARGURA, y])
  ),
];

function estaOcupado(x: number, y: number): boolean {
  const perto = (divisa: number) => Math.abs(x - divisa) < 2;
  const noLote = Math.abs(x) < 15 && y > -14.5 && y < 16;
  const naRua = y > 10.5 && y < 28;
  const noMuro =
    Math.abs(y - FUNDO_DOS_LOTES) < 2 ||
    Math.abs(y - FUNDO_DA_QUADRA) < 2 ||
    (y > FUNDO_DOS_LOTES && y < 14 && DIVISAS_DA_FRENTE.some(perto)) ||
    (y < FUNDO_DOS_LOTES && y > FUNDO_DA_QUADRA && DIVISAS_DO_FUNDO.some(perto));
  return noLote || naRua || noMuro;
}

const ARVORES_DO_LOTE: Arvore[] = [
  { x: -10, y: -9.6, raio: 1.9 },
  { x: -6, y: -10.4, raio: 1.4 },
  { x: 10.2, y: -9.8, raio: 2 },
  { x: 10, y: 9.6, raio: 1.5 },
];

export const arvores = [
  ...ARVORES_DO_LOTE,
  ...plantarArvores({
    sorte: criarSorteio(17),
    quantidade: 170,
    meiaLargura: MEIA_LARGURA,
    meiaProfundidade: MEIA_PROFUNDIDADE,
    casas,
    ocupado: estaOcupado,
  }),
];

export function desenharQuadra(maquete: Maquete) {
  const { ctx, camera } = maquete;
  maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE);
  maquete.pintarChao(
    criarRetangulo(-MEIA_LARGURA, 15, MEIA_LARGURA, 25.4),
    CORES.rua
  );
  const eixoDaRua: Ponto[] = [
    [-MEIA_LARGURA, 20.2],
    [MEIA_LARGURA, 20.2],
  ];
  ctx.save();
  ctx.setLineDash([camera.escala * 2, camera.escala * 2]);
  maquete.contornar(
    maquete.noChao(eixoDaRua),
    "#D5D9E8",
    Math.max(1, camera.escala * 0.22)
  );
  ctx.restore();
}

/** Pinta o que fica atrás do ponto, o que a cena mostra nele e o que fica na frente. */
export function desenharVizinhanca(
  maquete: Maquete,
  ponto: Ponto,
  desenharNoPonto: () => void
) {
  const limite = calcularProximidade(maquete, ponto);
  const separar = (naFrente: boolean) => {
    const pertence = (alvo: Ponto) =>
      calcularProximidade(maquete, alvo) >= limite === naFrente;
    return {
      casas: casas.filter(({ x, y }) => pertence([x, y])),
      arvores: arvores.filter(({ x, y }) => pertence([x, y])),
      muros: muros.filter(({ inicio, fim }) =>
        pertence([(inicio[0] + fim[0]) / 2, (inicio[1] + fim[1]) / 2])
      ),
    };
  };
  maquete.desenharObjetos(separar(false));
  desenharNoPonto();
  maquete.desenharObjetos(separar(true));
}

/** Crava os quatro marcos do lote e estica a linha entre eles. */
export function desenharMedicaoDoLote(
  maquete: Maquete,
  tempo: number,
  inicio: number,
  opacidade = 1
) {
  maquete.comOpacidade(opacidade, () => {
    maquete.tracar(
      maquete.noChao(fechar(LOTE), 1.6),
      trecho(tempo, inicio + 0.3, inicio + 1.9),
      CORES.campo,
      calcularEspessuraDaMedicao(maquete)
    );
    LOTE.forEach((canto, i) => {
      const comeco = inicio + i * 0.4;
      maquete.desenharMarco(
        canto,
        trecho(tempo, comeco, comeco + 0.5, chegada)
      );
    });
  });
}
