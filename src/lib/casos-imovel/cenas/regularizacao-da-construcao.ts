import { misturar } from "@/lib/cena-terreno/matematica";
import {
  calcularArea,
  criarCasa,
  criarMuro,
  criarSorteio,
  fechar,
  formatarNumero,
  misturarPontos,
  plantarArvores,
  trecho,
  type Poligono,
  type Ponto,
} from "../geometria";
import { CORES, type Cena, type Maquete } from "../maquete";

const MEIA_LARGURA = 27;
const MEIA_PROFUNDIDADE = 22;
const FRENTE = 14;
const ALTURA_DA_PLANTA = 15;

const lote: Poligono = [
  [-10, -11],
  [10, -11],
  [10, FRENTE],
  [-10, FRENTE],
];

const casaOriginal = criarCasa({
  x: -2,
  y: 1,
  largura: 8,
  profundidade: 9,
  giro: 0,
  altura: 3.6,
});
const ampliacao = criarCasa({
  x: 4.6,
  y: 2.6,
  largura: 5.2,
  profundidade: 5.8,
  giro: 0,
  altura: 2.6,
});
const contornoDaConstrucao: Poligono = [
  casaOriginal.cantos[0],
  casaOriginal.cantos[1],
  [2, -0.3],
  ampliacao.cantos[1],
  ampliacao.cantos[2],
  casaOriginal.cantos[3],
];
const paredeComum: Poligono = [
  [2, -0.3],
  [2, 5.5],
];

export const areaConstruida = calcularArea(contornoDaConstrucao);

const casas = [
  casaOriginal,
  ampliacao,
  ...[
    { x: -19, y: 2.4, largura: 8.4, profundidade: 9, giro: 0.04, altura: 3 },
    { x: 18.8, y: 1.8, largura: 8.6, profundidade: 8.6, giro: -0.05, altura: 5.2 },
  ].map(criarCasa),
];

const muros = [-10, 10]
  .flatMap((x) => criarMuro([x, -11], [x, FRENTE]))
  .concat(criarMuro([-MEIA_LARGURA, -11], [MEIA_LARGURA, -11]));

const arvores = plantarArvores({
  sorte: criarSorteio(31),
  quantidade: 24,
  meiaLargura: MEIA_LARGURA,
  meiaProfundidade: MEIA_PROFUNDIDADE,
  casas,
  ocupado: (x, y) =>
    y > 11.5 ||
    Math.abs(y + 11) < 2 ||
    (y > -12 && [-10, 10].some((divisa) => Math.abs(x - divisa) < 2)) ||
    (Math.abs(x) < 8.5 && y > -5),
});

const afastar = ([x, y]: Ponto): Ponto => [
  x + (x > 0 ? 0.6 : -0.6),
  y + (y > 1 ? 0.6 : -0.6),
];

/** Linha laranja que sobe pelas duas paredes voltadas para quem olha. */
function desenharMedicaoDasParedes(maquete: Maquete, tempo: number) {
  const { camera, projetar, tracar, comOpacidade } = maquete;
  const sobe = trecho(tempo, 3, 4);
  if (!sobe) return;
  const espessura = Math.max(1.8, camera.escala * 0.2);
  const [, , , frenteEsquerda] = casaOriginal.cantos;
  const alturaCasa = casaOriginal.altura * sobe;
  const alturaAmpliacao = ampliacao.altura * sobe;
  comOpacidade(1 - trecho(tempo, 5, 5.8), () => {
    tracar(
      [
        projetar(...casaOriginal.cantos[0], alturaCasa),
        projetar(...frenteEsquerda, alturaCasa),
        projetar(...casaOriginal.cantos[2], alturaCasa),
      ],
      1,
      CORES.campo,
      espessura
    );
    tracar(
      [
        projetar(...ampliacao.cantos[3], alturaAmpliacao),
        projetar(...ampliacao.cantos[2], alturaAmpliacao),
      ],
      1,
      CORES.campo,
      espessura
    );
    for (const [canto, altura] of [
      [casaOriginal.cantos[0], alturaCasa],
      [frenteEsquerda, alturaCasa],
      [casaOriginal.cantos[2], alturaCasa],
      [ampliacao.cantos[2], alturaAmpliacao],
    ] as [Ponto, number][]) {
      tracar(
        [projetar(...canto), projetar(...canto, altura)],
        1,
        CORES.campo,
        espessura
      );
    }
  });
}

/** A planta se descola do terreno, é aprovada e entra na matrícula. */
function desenharPlantaEMatricula(maquete: Maquete, tempo: number) {
  const { camera, noChao, comOpacidade, comSombra, contornar } = maquete;
  const averbada = trecho(tempo, 8.2, 9.4);
  const fio = maquete.espessuraDoFio();

  const altura = ALTURA_DA_PLANTA * trecho(tempo, 5, 6.3);
  const plantaVisivel = trecho(tempo, 5, 5.5) * (1 - trecho(tempo, 8.4, 9.2));
  comOpacidade(plantaVisivel, () => {
    comSombra(22, 14, "rgba(11,13,60,.28)", () =>
      maquete.pintarForma(noChao(lote, altura), "rgba(255,255,255,.96)")
    );
    contornar(noChao(fechar(lote), altura), CORES.cobalto, fio);
    maquete.tracar(
      noChao(fechar(contornoDaConstrucao), altura),
      trecho(tempo, 5.5, 6.7),
      CORES.cobalto,
      fio * 1.5
    );
    maquete.tracar(
      noChao(paredeComum, altura),
      trecho(tempo, 6.4, 6.9),
      CORES.cobalto,
      fio
    );
    const aprovada = trecho(tempo, 6.9, 7.4);
    maquete.escreverNoChao("Aprovada", [1.2, 10.2], 2.5, aprovada, altura);
    maquete.tracar(
      noChao(
        [
          [-7.4, 10],
          [-6.5, 11],
          [-5, 8.8],
        ],
        altura
      ),
      aprovada,
      CORES.cobalto,
      fio * 2
    );
  });

  const documento = maquete.desenharDocumento();
  const { x, y, largura, altura: alturaDaFolha, margem } = documento;
  maquete.escreverTitulo(documento, "Matrícula");
  const averbacaoEscrita = trecho(tempo, 9.2, 9.7);
  maquete.escreverRodape(
    documento,
    "Área construída",
    "não consta",
    CORES.tinta,
    1 - trecho(tempo, 8.8, 9.2)
  );
  maquete.escreverRodape(
    documento,
    "Área construída",
    `${formatarNumero(areaConstruida)} m²`,
    CORES.cobalto,
    averbacaoEscrita
  );

  const espaco: [number, number, number, number] = [
    x + margem,
    y + alturaDaFolha * 0.2,
    largura - 2 * margem,
    alturaDaFolha * 0.5,
  ];
  const espessura = Math.max(1.8, camera.escala * 0.2);
  contornar(
    fechar(maquete.reduzir(lote, espaco)),
    averbacaoEscrita > 0.5 ? CORES.cobalto : CORES.tinta,
    espessura
  );
  if (averbada > 0) {
    const noPapel = maquete.reduzir(contornoDaConstrucao, espaco, lote);
    const naPlanta = noChao(contornoDaConstrucao, altura);
    const voando = naPlanta.map((ponto, i) =>
      misturarPontos(ponto, noPapel[i], averbada)
    );
    comOpacidade(misturar(0.1, 0.3, averbada), () =>
      maquete.pintarForma(voando, CORES.cobalto)
    );
    contornar(fechar(voando), CORES.cobalto, espessura);
  }
}

/** Construção fora da matrícula: a casa que existe passa a constar no documento. */
export const cenaConstrucao: Cena = {
  meiaLargura: MEIA_LARGURA,
  meiaProfundidade: MEIA_PROFUNDIDADE,
  giro: -0.42,
  alturaReservada: 16,
  possuiFolha: true,
  inclinacoes: [0.68, 0.84],
  fins: [2, 4.8, 7.9, 10.6],
  calcularInclinacao: (tempo) =>
    misturar(0.68, 0.84, trecho(tempo, 4.8, 6.3) - trecho(tempo, 8.2, 9.6)),
  desenhar(maquete, tempo) {
    const { camera, noChao, projetar, pintarChao, comOpacidade } = maquete;

    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE);
    pintarChao(
      [
        [-MEIA_LARGURA, FRENTE + 1.6],
        [MEIA_LARGURA, FRENTE + 1.6],
        [MEIA_LARGURA, MEIA_PROFUNDIDADE],
        [-MEIA_LARGURA, MEIA_PROFUNDIDADE],
      ],
      CORES.rua
    );
    const regular = trecho(tempo, 9, 9.8);
    pintarChao(lote, CORES.regular, regular);
    maquete.desenharSombras({ casas, arvores });
    comOpacidade(1 - trecho(tempo, 5, 5.8), () =>
      maquete.tracar(
        noChao(fechar(contornoDaConstrucao.map(afastar))),
        trecho(tempo, 2.1, 3.3),
        CORES.campo,
        Math.max(1.8, camera.escala * 0.2)
      )
    );
    maquete.desenharObjetos({ casas, arvores, muros });
    desenharMedicaoDasParedes(maquete, tempo);

    const medidas: [string, Ponto][] = [
      ["13,20 m", [0.6, 8]],
      ["9,00 m", [-8.6, 1]],
    ];
    for (const [texto, posicao] of medidas) {
      maquete.escreverMedida(
        texto,
        projetar(...posicao),
        trecho(tempo, 3.4, 3.9) * (1 - trecho(tempo, 4.8, 5.3))
      );
    }
    comOpacidade(regular, () =>
      maquete.contornar(
        noChao(fechar(lote), 1.6),
        CORES.cobalto,
        Math.max(1.8, camera.escala * 0.2)
      )
    );
    desenharPlantaEMatricula(maquete, tempo);
  },
};
