import {
  calcularCentro,
  chegada,
  criarCasa,
  criarSorteio,
  fechar,
  plantarArvores,
  trecho,
} from "@/lib/casos-imovel/geometria";
import { CORES } from "@/lib/casos-imovel/maquete";
import type { CenaCabecalho } from "../../cena";
import { criarRetangulo } from "../../volumes";
import { criarVista, type Retangulo } from "../pecas";
import { SOMBRA_CLARA } from "../relevo";

const MEIA_LARGURA = 31;
const MEIA_PROFUNDIDADE = 19;

const RUAS: Retangulo[] = [
  [-30, -2.4, 30, 2.4],
  [-11.4, -18, -7, 18],
  [8, -18, 12.4, 18],
];
const AREA_VERDE = criarRetangulo(12.4, 2.4, 30, 18);
const AREA_INSTITUCIONAL = criarRetangulo(12.4, -18, 30, -2.4);

const dividir = ([x0, y0, x1, y1]: Retangulo, partes: number) =>
  Array.from({ length: partes }, (_, i) => {
    const passo = (x1 - x0) / partes;
    return criarRetangulo(x0 + passo * i, y0, x0 + passo * (i + 1), y1);
  });
const QUADRAS: { area: Retangulo; lotes: number }[] = [
  { area: [-30, -18, -11.4, -2.4], lotes: 3 },
  { area: [-7, -18, 8, -2.4], lotes: 2 },
  { area: [-30, 2.4, -11.4, 18], lotes: 3 },
  { area: [-7, 2.4, 8, 18], lotes: 2 },
];
const LOTES = QUADRAS.flatMap(({ area, lotes }) => dividir(area, lotes));

const casas = LOTES.map((lote, i) => {
  const [x, y] = calcularCentro(lote);
  return criarCasa({
    x,
    y: y - Math.sign(y) * 1.6,
    largura: 4.6,
    profundidade: 5.6,
    giro: 0,
    altura: i % 4 === 2 ? 4.8 : 3,
  });
});
const arvores = plantarArvores({
  sorte: criarSorteio(14),
  quantidade: 6,
  meiaLargura: MEIA_LARGURA,
  meiaProfundidade: MEIA_PROFUNDIDADE,
  casas: [],
  // As copas sobem na tela: só o fundo da área verde é plantado, para não cobrir o nome dela.
  ocupado: (x, y) => x < 14 || y < 4.4 || y > 8,
});

const CONTORNO = criarRetangulo(-30, -18, 30, 18);

/** A gleba vazia recebe ruas, quadras, lotes e as áreas que são de todos. */
export const urbanistico: CenaCabecalho = {
  duracao: 5.6,
  calcularVista: criarVista({ largura: 76, inclinacao: 0.84, descida: 0.6 }),
  desenhar(maquete, tempo) {
    const { noChao, pintarChao, tracar } = maquete;
    const fio = maquete.espessuraDoFio();

    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE, SOMBRA_CLARA);
    pintarChao(CONTORNO, "#FFFFFF");
    RUAS.forEach((rua, i) =>
      pintarChao(
        criarRetangulo(...rua),
        "#DDE1EE",
        trecho(tempo, 0.9 + i * 0.2, 1.5 + i * 0.2)
      )
    );
    pintarChao(AREA_VERDE, "#D6E2CF", trecho(tempo, 2.9, 3.5));
    pintarChao(AREA_INSTITUCIONAL, CORES.regular, trecho(tempo, 3.1, 3.7));

    tracar(
      noChao(fechar(CONTORNO)),
      trecho(tempo, 0.1, 1.1),
      CORES.cobalto,
      fio * 2
    );
    QUADRAS.forEach(({ area }, i) =>
      tracar(
        noChao(fechar(criarRetangulo(...area))),
        trecho(tempo, 1.3 + i * 0.15, 2.1 + i * 0.15),
        CORES.cobalto,
        fio * 1.6
      )
    );
    [AREA_VERDE, AREA_INSTITUCIONAL].forEach((area, i) =>
      tracar(
        noChao(fechar(area)),
        trecho(tempo, 1.9 + i * 0.15, 2.7 + i * 0.15),
        CORES.cobalto,
        fio * 1.6
      )
    );
    LOTES.forEach((lote, i) =>
      tracar(
        noChao(fechar(lote)),
        trecho(tempo, 2 + i * 0.09, 2.6 + i * 0.09),
        CORES.cobalto,
        fio
      )
    );

    maquete.escreverNoChao(
      "Área verde",
      [21.2, 13],
      2.5,
      trecho(tempo, 3.3, 3.8)
    );
    maquete.escreverNoChao(
      "Institucional",
      [21.2, -10.2],
      2.4,
      trecho(tempo, 3.5, 4)
    );

    const erguidas = casas.flatMap((casa, i) => {
      const subida = trecho(tempo, 3.7 + i * 0.08, 4.4 + i * 0.08, chegada);
      return subida
        ? [
            criarCasa({
              ...casa,
              largura: casa.largura * subida,
              profundidade: casa.profundidade * subida,
              altura: casa.altura * subida,
            }),
          ]
        : [];
    });
    const crescidas = arvores.map((arvore) => ({
      ...arvore,
      raio: arvore.raio * trecho(tempo, 3.6, 4.5, chegada),
    }));
    maquete.desenharSombras({ casas: erguidas, arvores: crescidas });
    maquete.desenharObjetos({ casas: erguidas, arvores: crescidas });
  },
};
