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
  criarSombraDePredio,
  criarVista,
  desenharFolhaPresa,
  desenharLinhasDeTexto,
  desenharPredio,
  desenharSelo,
  tracejarVolume,
  type Retangulo,
} from "../pecas";
import { SOMBRA_CLARA } from "../relevo";

const MEIA_LARGURA = 31;
const MEIA_PROFUNDIDADE = 13;
const FUNDO = -10;
const FRENTE = 7.6;
const CENTROS = [-22.8, -7.6, 7.6, 22.8];
const MEIO_LOTE = 6.9;

/** Os quatro alvarás saem em sequência, da esquerda para a direita. */
const instanteDoAlvara = (indice: number) => 0.4 + indice * 0.95;

const casaDemolida = criarCasa({
  x: CENTROS[2],
  y: -1.6,
  largura: 8.6,
  profundidade: 8,
  giro: 0,
  altura: 3.2,
});
const casaPronta = criarCasa({
  x: CENTROS[3],
  y: -1.6,
  largura: 8.6,
  profundidade: 8.6,
  giro: 0,
  altura: 3.4,
});
const arvoresDaCasa: Arvore[] = [
  { x: CENTROS[3] - 5, y: 5, raio: 1.2 },
  { x: CENTROS[3] + 5, y: 4.4, raio: 1.4 },
];

type DesenharLote = (maquete: Maquete, liberado: number) => void;

const construir: DesenharLote = (maquete, liberado) => {
  const planta: Retangulo = [CENTROS[0] - 4.2, -6.4, CENTROS[0] + 4.2, 2.6];
  if (liberado) {
    maquete.desenharSombras({
      casas: [criarSombraDePredio(planta, 6.4 * liberado - 1)],
      arvores: [],
    });
  }
  desenharPredio(maquete, planta, { andares: 2, subida: liberado });
  maquete.comOpacidade(1 - liberado, () =>
    tracejarVolume(maquete, planta, 6.4)
  );
};

const lotear: DesenharLote = (maquete, liberado) => {
  const [x0, x1] = [CENTROS[1] - MEIO_LOTE, CENTROS[1] + MEIO_LOTE];
  const fio = maquete.espessuraDoFio();
  const divisas: [Ponto, Ponto][] = [
    [
      [x0, -1.2],
      [x1, -1.2],
    ],
    ...[1, 2].map((i): [Ponto, Ponto] => {
      const x = x0 + ((x1 - x0) * i) / 3;
      return [
        [x, FUNDO],
        [x, FRENTE],
      ];
    }),
  ];
  for (const divisa of divisas) {
    maquete.tracar(
      maquete.noChao(divisa),
      liberado,
      CORES.cobalto,
      fio * 1.5
    );
  }
};

const demolir: DesenharLote = (maquete, liberado) => {
  const { x, y, largura, profundidade, altura } = casaDemolida;
  maquete.comOpacidade(liberado, () =>
    tracejarVolume(
      maquete,
      [
        x - largura / 2,
        y - profundidade / 2,
        x + largura / 2,
        y + profundidade / 2,
      ],
      altura
    )
  );
  const restante = { ...casaDemolida, altura: altura * (1 - liberado) };
  maquete.comOpacidade(1 - liberado, () => {
    maquete.desenharSombras({ casas: [restante], arvores: [] });
    maquete.desenharObjetos({ casas: [restante], arvores: [] });
  });
};

const habitar: DesenharLote = (maquete, liberado) => {
  const [x, y] = CENTROS.slice(3).concat(FRENTE);
  maquete.pintarChao(
    criarRetangulo(x - 1.2, 2.7, x + 1.2, y),
    "#FFFFFF",
    liberado
  );
  const objetos = {
    casas: [casaPronta],
    arvores: arvoresDaCasa.map((arvore) => ({
      ...arvore,
      raio: arvore.raio * (0.35 + 0.65 * liberado),
    })),
  };
  maquete.desenharSombras(objetos);
  maquete.desenharObjetos(objetos);
};

/** Na ordem da lista da página: construção, loteamento, demolição e habite-se. */
const LOTES: { desenhar: DesenharLote; topo: number }[] = [
  { desenhar: construir, topo: 6.4 },
  { desenhar: lotear, topo: 0 },
  { desenhar: demolir, topo: 0 },
  { desenhar: habitar, topo: 5.4 },
];

/** Cada lote espera o seu documento; quando ele sai, o lote muda. */
export const alvaras: CenaCabecalho = {
  duracao: 5.6,
  calcularVista: criarVista({
    largura: 76,
    inclinacao: 0.64,
    giro: -0.3,
    descida: 4.4,
  }),
  desenhar(maquete, tempo) {
    const { noChao, pintarChao } = maquete;
    const fio = maquete.espessuraDoFio();
    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE, SOMBRA_CLARA);
    pintarChao(
      criarRetangulo(-MEIA_LARGURA, 8.8, MEIA_LARGURA, MEIA_PROFUNDIDADE),
      CORES.rua
    );

    LOTES.forEach((_, i) => {
      const lote = criarRetangulo(
        CENTROS[i] - MEIO_LOTE,
        FUNDO,
        CENTROS[i] + MEIO_LOTE,
        FRENTE
      );
      const inicio = instanteDoAlvara(i);
      pintarChao(lote, "#FFFFFF");
      pintarChao(lote, CORES.regular, trecho(tempo, inicio + 0.6, inicio + 1.1));
      maquete.contornar(noChao(fechar(lote)), CORES.cobalto, fio * 1.3);
    });
    // Da direita para a esquerda: o giro da câmera deixa os lotes da esquerda mais perto.
    for (let i = LOTES.length - 1; i >= 0; i--) {
      const inicio = instanteDoAlvara(i) + 0.7;
      LOTES[i].desenhar(maquete, trecho(tempo, inicio, inicio + 0.9));
    }
    LOTES.forEach(({ topo }, i) => {
      const inicio = instanteDoAlvara(i);
      desenharFolhaPresa(
        maquete,
        {
          ponto: [CENTROS[i], -2],
          pe: topo,
          nivel: 9.4,
          surgiu: trecho(tempo, inicio, inicio + 0.6, chegada),
          largura: 7.4,
          larguraMinima: 34,
        },
        (folha) => {
          desenharLinhasDeTexto(maquete, folha, [0.18, 0.3, 0.42]);
          desenharSelo(
            maquete,
            [folha.x + folha.largura / 2, folha.y + folha.altura * 0.71],
            folha.largura * 0.22,
            trecho(tempo, inicio + 0.4, inicio + 0.8, chegada)
          );
        }
      );
    });
  },
};
