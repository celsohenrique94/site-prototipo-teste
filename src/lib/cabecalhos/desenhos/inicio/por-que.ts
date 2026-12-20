import {
  chegada,
  criarCasa,
  fechar,
  trecho,
  type Poligono,
  type Ponto,
} from "@/lib/casos-imovel/geometria";
import { CORES, type Maquete } from "@/lib/casos-imovel/maquete";
import type { CenaCabecalho } from "../../cena";
import { calcularEspessuraDaMedicao, criarRetangulo } from "../../volumes";
import { criarVista, linear } from "../pecas";
import { SOMBRA_CLARA } from "../relevo";

/** A folha do projeto, deitada: planta à esquerda, carimbo à direita, andamento embaixo. */
const MEIA_LARGURA = 26;
const MEIA_PROFUNDIDADE = 17;
const DIVISA_DO_CARIMBO = 7;
const DIVISA_DO_ANDAMENTO = 10.6;
const DIVISA_DA_ART = 5;
const MOLDURA = criarRetangulo(-25, -16, 25, 16);

const LOTE: Poligono = [
  [-17, -10.4],
  [-3.4, -9.4],
  [-2.2, 3.6],
  [-17.8, 3.6],
];
const VIZINHANCA: Poligono[] = [
  [
    [-25, -11],
    [-17, -10.4],
    [-17.8, 3.6],
    [-25, 3.6],
  ],
  [
    [-3.4, -9.4],
    [DIVISA_DO_CARIMBO, -8.6],
    [DIVISA_DO_CARIMBO, 3.6],
    [-2.2, 3.6],
  ],
];
const casa = { x: -10, y: -3.2, largura: 8.6, profundidade: 7.4, giro: 0.03 };
const ALTURA_DA_CASA = 3.4;

const ORGAOS = ["Prefeitura", "Ambiental", "INCRA", "Cartório"];
/** Uma inicial alta, laços que diminuem e um traço que volta por baixo. */
const ASSINATURA: Poligono = [
  ...Array.from({ length: 61 }, (_, i): Ponto => {
    const t = i / 60;
    const volta = t * Math.PI * 9 - 1.2;
    const tamanho = 2.4 * (1 - t) ** 1.6 + 0.5;
    return [
      14.8 + t * 7.4 + Math.cos(volta) * tamanho * 0.45,
      10.8 + Math.sin(volta) * tamanho,
    ];
  }),
  [23.8, 10],
  [15.4, 12.2],
];

const FINS = [2.4, 4.8, 6.6, 8.8];

const riscar = (maquete: Maquete, pontos: Poligono, cor = "#B9BFD6") =>
  maquete.contornar(maquete.noChao(pontos), cor, maquete.espessuraDoFio() * 0.8);

/** Medição, vistos, assinatura e andamento se juntam na mesma folha. */
export const porQue: CenaCabecalho = {
  duracao: FINS[FINS.length - 1],
  fins: FINS,
  calcularVista: criarVista({
    largura: 71,
    giro: -0.36,
    inclinacao: 0.84,
    foco: [2.4, 0.9],
    descida: -3.8,
  }),
  desenhar(maquete, tempo) {
    const { noChao, pintarChao, tracar } = maquete;
    const fio = maquete.espessuraDoFio();
    const [medicao, burocracia, responsabilidade] = FINS;
    const erguida = trecho(tempo, responsabilidade + 0.2, responsabilidade + 1.4);

    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE, SOMBRA_CLARA);
    pintarChao(
      criarRetangulo(
        -MEIA_LARGURA,
        -MEIA_PROFUNDIDADE,
        MEIA_LARGURA,
        MEIA_PROFUNDIDADE
      ),
      "#FFFFFF"
    );
    for (const divisa of [
      fechar(MOLDURA),
      [
        [DIVISA_DO_CARIMBO, -16],
        [DIVISA_DO_CARIMBO, 16],
      ],
      [
        [-25, DIVISA_DO_ANDAMENTO],
        [DIVISA_DO_CARIMBO, DIVISA_DO_ANDAMENTO],
      ],
      [
        [DIVISA_DO_CARIMBO, DIVISA_DA_ART],
        [25, DIVISA_DA_ART],
      ],
    ] satisfies Poligono[]) {
      riscar(maquete, divisa, CORES.cobalto);
    }
    VIZINHANCA.forEach((lote) => riscar(maquete, fechar(lote)));

    pintarChao(LOTE, CORES.regular, erguida);
    tracar(
      noChao(fechar(LOTE)),
      trecho(tempo, 1.6, medicao),
      CORES.cobalto,
      fio * 1.7
    );

    ORGAOS.forEach((orgao, i) => {
      const y = -13.2 + i * 5;
      const visto = trecho(
        tempo,
        medicao + 0.2 + i * 0.5,
        medicao + 0.6 + i * 0.5
      );
      maquete.escreverNoChao(orgao, [14, y], 2, 1);
      riscar(maquete, fechar(criarRetangulo(20.8, y - 1.4, 23.6, y + 1.4)));
      tracar(
        noChao([
          [21.3, y],
          [22.1, y + 0.9],
          [23.8, y - 1.6],
        ]),
        visto,
        CORES.cobalto,
        fio * 2.6
      );
    });

    maquete.escreverNoChao("ART", [10.6, 10.6], 2.6, 1);
    riscar(maquete, [
      [14, 13],
      [23.6, 13],
    ]);
    tracar(
      noChao(ASSINATURA),
      trecho(tempo, burocracia + 0.2, responsabilidade - 0.2, linear),
      CORES.cobalto,
      fio * 1.7
    );

    const largura = 7.1;
    FINS.forEach((fim, i) => {
      const x = -23.8 + i * (largura + 0.5);
      const andamento = trecho(tempo, i ? FINS[i - 1] : 0, fim, linear);
      pintarChao(criarRetangulo(x, 12.6, x + largura, 14), "#DDE1EE");
      pintarChao(
        criarRetangulo(x, 12.6, x + largura * andamento, 14),
        CORES.cobalto
      );
    });

    if (erguida) {
      const atual = criarCasa({ ...casa, altura: ALTURA_DA_CASA * erguida });
      maquete.desenharSombras({ casas: [atual], arvores: [] });
      maquete.comOpacidade(Math.min(1, erguida * 3), () =>
        maquete.desenharObjetos({ casas: [atual], arvores: [] })
      );
    }

    maquete.comOpacidade(1 - trecho(tempo, medicao, medicao + 0.6), () => {
      tracar(
        noChao(fechar(LOTE)),
        trecho(tempo, 0.4, 1.8),
        CORES.campo,
        calcularEspessuraDaMedicao(maquete)
      );
      LOTE.forEach((canto, i) =>
        maquete.desenharMarco(
          canto,
          trecho(tempo, 0.1 + i * 0.35, 0.6 + i * 0.35, chegada)
        )
      );
    });
  },
};
