import {
  criarCasa,
  criarMuro,
  fechar,
  trecho,
  type Arvore,
  type Ponto,
} from "@/lib/casos-imovel/geometria";
import { CORES, type Maquete } from "@/lib/casos-imovel/maquete";
import { misturar } from "@/lib/cena-terreno/matematica";
import type { CenaCabecalho } from "../../cena";
import {
  calcularEspessuraDaMedicao,
  calcularProximidade,
  criarCirculo,
  criarRetangulo,
} from "../../volumes";
import { MEIA_LARGURA, MEIA_PROFUNDIDADE, SOMBRA_CLARA } from "../relevo";

const FIM_DO_LOTE = 6;
const CALCADA = criarRetangulo(-MEIA_LARGURA, FIM_DO_LOTE, MEIA_LARGURA, 8.6);
const RUA = criarRetangulo(
  -MEIA_LARGURA,
  8.6,
  MEIA_LARGURA,
  MEIA_PROFUNDIDADE
);
const ALTURA_DO_POSTE = 8;
const POSTES: Ponto[] = [
  [-17, 7.6],
  [0, 7.6],
  [17, 7.6],
];
const BUEIROS: Ponto[] = [
  [-8.5, 11.2],
  [8.5, 11.2],
];

const casas = [
  criarCasa({ x: -7, y: -3, largura: 12, profundidade: 8, giro: 0, altura: 3.2 }),
  criarCasa({ x: 11, y: -7, largura: 7, profundidade: 5.6, giro: 0, altura: 2.6 }),
];
const arvores: Arvore[] = [
  { x: -16, y: -9.6, raio: 1.7 },
  { x: 3.6, y: -9.4, raio: 1.9 },
  { x: 5.4, y: 2, raio: 1.6 },
  { x: 14.6, y: 1.6, raio: 2 },
  { x: -15.8, y: 3, raio: 1.4 },
];
const muros = [
  ...criarMuro([-18.6, FIM_DO_LOTE], [-18.6, -12.4]),
  ...criarMuro([-18.6, -12.4], [18.6, -12.4]),
  ...criarMuro([18.6, -12.4], [18.6, FIM_DO_LOTE]),
];

/** Instante em que a medição passa por cada distância da esquerda. */
const instanteDe = (x: number) => 0.4 + ((x + MEIA_LARGURA) / 40) * 3.2;
const calcularRegistro = (tempo: number, x: number) =>
  trecho(tempo, instanteDe(x), instanteDe(x) + 0.5);

function desenharPoste(maquete: Maquete, [x, y]: Ponto) {
  const { camera, projetar, contornar } = maquete;
  const espessura = Math.max(1.6, camera.escala * 0.26);
  contornar(
    [projetar(x, y), projetar(x, y, ALTURA_DO_POSTE)],
    "#8F98BF",
    espessura
  );
  contornar(
    [
      projetar(x, y - 1, ALTURA_DO_POSTE - 0.6),
      projetar(x, y + 1, ALTURA_DO_POSTE - 0.6),
    ],
    "#8F98BF",
    espessura
  );
}

function desenharFiacao(maquete: Maquete, tempo: number) {
  const { projetar, tracar } = maquete;
  const extremos: Ponto[] = [
    [-MEIA_LARGURA, 7.6],
    ...POSTES,
    [MEIA_LARGURA, 7.6],
  ];
  for (const lado of [-1, 1]) {
    const fio = extremos.slice(1).flatMap(([x, y], i) => {
      const anterior = extremos[i][0];
      const vao = x - anterior;
      return Array.from({ length: 9 }, (_, parte) => {
        const avanco = parte / 8;
        const barriga = Math.sin(avanco * Math.PI) * vao * 0.045;
        return projetar(
          anterior + vao * avanco,
          y + lado,
          ALTURA_DO_POSTE - 0.6 - barriga
        );
      });
    });
    tracar(
      fio,
      trecho(tempo, instanteDe(-MEIA_LARGURA), instanteDe(MEIA_LARGURA), (v) => v),
      "#8F98BF",
      Math.max(0.8, maquete.camera.escala * 0.09)
    );
  }
}

/** A medição atravessa o terreno e registra tudo o que existe nele e em volta. */
export const cadastral: CenaCabecalho = {
  duracao: 4.6,
  calcularVista: () => ({
    giro: -0.4,
    inclinacao: 0.66,
    largura: 60,
    foco: [0, 0],
    descida: 1.6,
  }),
  desenhar(maquete, tempo) {
    const { noChao, pintarChao, pintarForma, tracar } = maquete;
    const fio = maquete.espessuraDoFio();

    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE, SOMBRA_CLARA);
    pintarChao(RUA, "#DDE1EE");
    pintarChao(CALCADA, "#FFFFFF");

    for (const ponto of BUEIROS) {
      const registro = calcularRegistro(tempo, ponto[0]);
      maquete.comOpacidade(registro, () => {
        pintarForma(noChao(criarCirculo(...ponto, 0.9)), CORES.cobalto);
      });
    }
    for (const { x, cantos } of casas) {
      tracar(
        noChao(fechar(cantos)),
        calcularRegistro(tempo, x),
        CORES.cobalto,
        fio * 2.4
      );
    }
    for (const { x, y, raio } of arvores) {
      tracar(
        noChao(fechar(criarCirculo(x, y, raio))),
        calcularRegistro(tempo, x),
        CORES.cobalto,
        fio
      );
    }

    const frente = misturar(
      -MEIA_LARGURA,
      MEIA_LARGURA,
      trecho(tempo, 0.4, 3.6, (valor) => valor)
    );
    const varredura = trecho(tempo, 0.2, 0.5) - trecho(tempo, 3.5, 3.8);
    maquete.comOpacidade(varredura, () =>
      maquete.contornar(
        noChao([
          [frente, -MEIA_PROFUNDIDADE],
          [frente, MEIA_PROFUNDIDADE],
        ]),
        CORES.campo,
        calcularEspessuraDaMedicao(maquete) * 1.2
      )
    );

    const nada = { casas: [], arvores: [], muros: [] };
    const fila: { ponto: Ponto; desenhar: () => void }[] = [
      ...casas.map((casa) => ({
        ponto: [casa.x, casa.y] as Ponto,
        desenhar: () => {
          maquete.desenharSombras({ ...nada, casas: [casa] });
          maquete.desenharObjetos({ ...nada, casas: [casa] });
        },
      })),
      ...arvores.map((arvore) => ({
        ponto: [arvore.x, arvore.y] as Ponto,
        desenhar: () => {
          maquete.desenharSombras({ ...nada, arvores: [arvore] });
          maquete.desenharObjetos({ ...nada, arvores: [arvore] });
        },
      })),
      ...muros.map((muro) => ({
        ponto: [
          (muro.inicio[0] + muro.fim[0]) / 2,
          (muro.inicio[1] + muro.fim[1]) / 2,
        ] as Ponto,
        desenhar: () => maquete.desenharObjetos({ ...nada, muros: [muro] }),
      })),
      ...POSTES.map((poste) => ({
        ponto: poste,
        desenhar: () => desenharPoste(maquete, poste),
      })),
    ];
    fila
      .sort(
        (a, b) =>
          calcularProximidade(maquete, a.ponto) -
          calcularProximidade(maquete, b.ponto)
      )
      .forEach(({ ponto, desenhar }) =>
        maquete.comOpacidade(
          misturar(0.2, 1, calcularRegistro(tempo, ponto[0])),
          desenhar
        )
      );
    desenharFiacao(maquete, tempo);
  },
};
