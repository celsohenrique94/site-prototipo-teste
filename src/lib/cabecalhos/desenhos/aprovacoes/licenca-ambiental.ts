import {
  chegada,
  criarSorteio,
  fechar,
  plantarArvores,
  trecho,
  type Poligono,
  type Ponto,
} from "@/lib/casos-imovel/geometria";
import { CORES } from "@/lib/casos-imovel/maquete";
import { misturar } from "@/lib/cena-terreno/matematica";
import type { CenaCabecalho } from "../../cena";
import {
  criarPecasDeArvores,
  criarSombraDePredio,
  criarVista,
  desenharFolhaPresa,
  desenharLinhasDeTexto,
  desenharPredio,
  desenharSelo,
  pintarDoFundoParaFrente,
  type Retangulo,
} from "../pecas";
import { SOMBRA_CLARA } from "../relevo";

const MEIA_LARGURA = 26;
const MEIA_PROFUNDIDADE = 16;
const MEIA_AGUA = 1.9;
const FAIXA_PRESERVADA = 7.4;

const eixoDoRio = (y: number) => 10 + 2.4 * Math.sin(y / 6.5);
const posicoes = Array.from(
  { length: 17 },
  (_, i) => -MEIA_PROFUNDIDADE + i * 2
);
const criarFaixa = (meia: number): Poligono => [
  ...posicoes.map((y): Ponto => [eixoDoRio(y) - meia, y]),
  ...posicoes.map((y): Ponto => [eixoDoRio(y) + meia, y]).reverse(),
];
const RIO = criarFaixa(MEIA_AGUA);

/** Onde cada prédio foi imaginado e onde ele fica para não tocar na faixa do rio. */
const PREDIOS = [-8.4, 5].flatMap((y) =>
  [
    { de: -19, para: -20.6 },
    { de: -9, para: -12.4 },
    { de: 2.6, para: -4.2 },
  ].map((x) => ({ ...x, y }))
);
const MEIO_PREDIO = 2.9;

const arvores = plantarArvores({
  sorte: criarSorteio(27),
  quantidade: 24,
  meiaLargura: MEIA_LARGURA,
  meiaProfundidade: MEIA_PROFUNDIDADE,
  casas: [],
  ocupado: (x, y) => {
    const distancia = Math.abs(x - eixoDoRio(y));
    return distancia < MEIA_AGUA + 1.4 || x < eixoDoRio(y) - 6.4 || x > 22;
  },
});

/** O estudo marca a faixa do rio, e o projeto recua para preservá-la. */
export const licencaAmbiental: CenaCabecalho = {
  duracao: 5.4,
  calcularVista: criarVista({ largura: 66, inclinacao: 0.72, descida: 3.4 }),
  desenhar(maquete, tempo) {
    const { ctx, noChao, pintarChao } = maquete;
    const fio = maquete.espessuraDoFio();
    const demarcada = trecho(tempo, 0.9, 2);
    const recuo = trecho(tempo, 2.2, 3.4);
    const faixa = criarFaixa(
      misturar(MEIA_AGUA, FAIXA_PRESERVADA, demarcada)
    );

    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE, SOMBRA_CLARA);
    maquete.comOpacidade(demarcada, () => {
      pintarChao(faixa, "#D3E0CB");
      ctx.save();
      ctx.setLineDash([fio * 3.4, fio * 2.6]);
      maquete.contornar(
        noChao(faixa.slice(0, posicoes.length)),
        CORES.cobalto,
        fio * 1.4
      );
      ctx.restore();
    });
    pintarChao(RIO, "#AEBBF2");

    const plantas = PREDIOS.map(({ de, para, y }): Retangulo => {
      const x = misturar(de, para, recuo);
      return [x - MEIO_PREDIO, y - 4, x + MEIO_PREDIO, y + 4];
    });
    for (const planta of plantas) {
      const [x0, y0, x1, y1] = planta;
      const terreno: Poligono = [
        [x0 - 0.7, y0 - 0.9],
        [x1 + 0.7, y0 - 0.9],
        [x1 + 0.7, y1 + 0.9],
        [x0 - 0.7, y1 + 0.9],
      ];
      pintarChao(terreno, "#FFFFFF");
      pintarChao(terreno, CORES.regular, trecho(tempo, 4.2, 4.9));
      maquete.contornar(noChao(fechar(terreno)), CORES.cobalto, fio);
    }

    const crescidas = arvores.map((arvore) => ({
      ...arvore,
      raio: arvore.raio * misturar(0.55, 1, demarcada),
    }));
    maquete.desenharSombras({
      casas: plantas.map((planta) => criarSombraDePredio(planta, 3.2)),
      arvores: crescidas,
    });
    pintarDoFundoParaFrente(maquete, [
      ...criarPecasDeArvores(maquete, crescidas),
      ...plantas.map((planta) => ({
        ponto: [
          (planta[0] + planta[2]) / 2,
          (planta[1] + planta[3]) / 2,
        ] as Ponto,
        desenhar: () =>
          desenharPredio(maquete, planta, { andares: 1, alturaDoAndar: 3.4 }),
      })),
    ]);

    desenharFolhaPresa(
      maquete,
      {
        ponto: [-13, -14],
        nivel: 4.4,
        surgiu: trecho(tempo, 3.3, 4, chegada),
        largura: 8.4,
        larguraMinima: 44,
      },
      (folha) => {
        desenharLinhasDeTexto(maquete, folha, [0.18, 0.3, 0.42]);
        desenharSelo(
          maquete,
          [folha.x + folha.largura / 2, folha.y + folha.altura * 0.71],
          folha.largura * 0.2,
          trecho(tempo, 4, 4.5, chegada)
        );
      }
    );
  },
};
