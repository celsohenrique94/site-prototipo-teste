import { misturar } from "@/lib/cena-terreno/matematica";
import {
  calcularCentro,
  chegada,
  criarCasa,
  criarMuro,
  criarSorteio,
  fechar,
  misturarPontos,
  plantarArvores,
  trecho,
  type Poligono,
  type Ponto,
} from "../geometria";
import { CORES, type Cena, type Maquete } from "../maquete";

const MEIA_LARGURA = 30;
const MEIA_PROFUNDIDADE = 24;
const FRENTE = 16.5;
const LATERAL = 20;

const ocupado: Poligono = [
  [3.6, -8.4],
  [LATERAL, -7.6],
  [LATERAL, FRENTE],
  [4.4, FRENTE],
];
const divisaOeste: Ponto = [-13.2, -8.9];
const divisaDosFundos: Ponto = [-9, -8.8];
const divisaDoMeio: Ponto = [7, -8.2];
const fundo = -MEIA_PROFUNDIDADE;

const vizinhosDeDivisa: Poligono[] = [
  [divisaOeste, ocupado[0], ocupado[3], [-13, FRENTE]],
  [[-9, fundo], [7, fundo], divisaDoMeio, ocupado[0], divisaDosFundos],
  [[7, fundo], [LATERAL, fundo], ocupado[1], divisaDoMeio],
];
const vizinhos: Poligono[] = [
  ...vizinhosDeDivisa,
  [[-MEIA_LARGURA, -9], divisaOeste, [-13, FRENTE], [-MEIA_LARGURA, FRENTE]],
  [
    [-MEIA_LARGURA, fundo],
    [-9, fundo],
    divisaDosFundos,
    divisaOeste,
    [-MEIA_LARGURA, -9],
  ],
];

const casas = [
  { x: 12.4, y: 5.6, largura: 8, profundidade: 8.6, giro: 0.02, altura: 3 },
  { x: -4.6, y: 4.6, largura: 8.6, profundidade: 9, giro: -0.04, altura: 5.2 },
  { x: -21.6, y: 4.8, largura: 8.4, profundidade: 8.6, giro: 0.05, altura: 3 },
  { x: -20, y: -17, largura: 9, profundidade: 7, giro: 0.04, altura: 3 },
  { x: -1, y: -17, largura: 8.6, profundidade: 6.8, giro: -0.05, altura: 3 },
  { x: 13.6, y: -17.2, largura: 7, profundidade: 6.8, giro: 0.04, altura: 3 },
].map(criarCasa);

/** A horta mostra que alguém cuida do terreno há tempo. */
const canteiros = [8.4, 11.8, 15.2].map((x): Poligono => [
  [x, -5.6],
  [x + 2.2, -5.6],
  [x + 2.2, -1.6],
  [x, -1.6],
]);

const muros = [
  ...criarMuro([-MEIA_LARGURA, -9], divisaOeste),
  ...criarMuro(divisaOeste, ocupado[0]),
  ...criarMuro(ocupado[0], ocupado[1]),
  ...criarMuro(ocupado[0], ocupado[3]),
  ...criarMuro(divisaOeste, [-13, FRENTE]),
  ...criarMuro(divisaDosFundos, [-9, fundo]),
  ...criarMuro(divisaDoMeio, [7, fundo]),
];

const arvores = plantarArvores({
  sorte: criarSorteio(23),
  quantidade: 22,
  meiaLargura: MEIA_LARGURA,
  meiaProfundidade: MEIA_PROFUNDIDADE,
  casas,
  ocupado: (x, y) =>
    y > FRENTE - 2 ||
    x > LATERAL - 2 ||
    Math.abs(y + 8.6) < 2 ||
    [4, -13.1].some((divisa) => y > -9 && Math.abs(x - divisa) < 1.9) ||
    [-9, 7].some((divisa) => y < -8 && Math.abs(x - divisa) < 1.9) ||
    (x > 6 && y > -7.5 && y < 0.5),
});

const INICIOS_ASSINATURAS = [6.2, 6.7, 7.2];

/** Rabisco de assinatura: a mesma forma, com uma variação para cada vizinho. */
const criarAssinatura = (
  x: number,
  y: number,
  largura: number,
  variacao: number
): Poligono =>
  Array.from({ length: 26 }, (_, i) => {
    const avanco = i / 25;
    const altura = largura * 0.07 * (1 - avanco * 0.6);
    return [
      x + largura * (avanco + 0.035 * Math.sin(i * 1.15 + variacao)),
      y - altura * Math.sin(i * (1.1 + variacao * 0.09) + variacao),
    ];
  });

/** Ficha tracejada: o lugar da matrícula que ainda não existe. */
function desenharFichaAusente(maquete: Maquete, opacidade: number) {
  const { ctx, camera, projetar, comOpacidade, contornar } = maquete;
  comOpacidade(opacidade, () => {
    const largura = Math.max(27, camera.escala * 5);
    const altura = largura * 1.32;
    const [centroX, base] = projetar(...calcularCentro(ocupado), 9.9);
    const x = centroX - largura / 2;
    const y = base - altura;
    const chanfro = largura * 0.17;
    contornar(
      [
        [centroX, base],
        projetar(...calcularCentro(ocupado), 4.4),
      ],
      CORES.cobalto,
      1.4
    );
    const folha: Poligono = [
      [x, y],
      [x + largura - chanfro, y],
      [x + largura, y + chanfro],
      [x + largura, y + altura],
      [x, y + altura],
    ];
    maquete.pintarForma(folha, "rgba(237,238,234,.9)");
    ctx.setLineDash([4, 4]);
    contornar(fechar(folha), CORES.cobalto, 1.6);
  });
}

function desenharPlanta(maquete: Maquete, tempo: number) {
  const { camera, noChao, comOpacidade, contornar } = maquete;
  const aberta = trecho(tempo, 4.7, 5.3);
  if (!aberta) return;

  const registrada = trecho(tempo, 8.2, 8.9);
  const documento = maquete.desenharDocumento({
    proporcao: 1.4,
    afastamento: 46,
    opacidade: aberta,
  });
  const { x, y, largura, altura, margem, corpo } = documento;
  maquete.escreverTitulo(documento, "Planta", aberta * (1 - registrada));
  maquete.escreverTitulo(documento, "Matrícula", registrada);

  const noPapel = maquete.reduzir(ocupado, [
    x + margem,
    y + altura * 0.17,
    largura - 2 * margem,
    altura * 0.38,
  ]);
  const noTerreno = noChao(ocupado, 1.6);
  const subiu = trecho(tempo, 5.1, 6.2);
  if (subiu > 0) {
    comOpacidade(0.16 * registrada, () =>
      maquete.pintarForma(noPapel, CORES.cobalto)
    );
    contornar(
      fechar(
        noTerreno.map((ponto, i) => misturarPontos(ponto, noPapel[i], subiu))
      ),
      CORES.cobalto,
      Math.max(1.8, camera.escala * 0.2)
    );
  }

  comOpacidade(1 - registrada, () => {
    const topo = y + altura * 0.66;
    comOpacidade(trecho(tempo, 5.8, 6.3), () =>
      maquete.escrever(
        "Vizinhos",
        x + margem,
        topo,
        corpo * 0.86,
        CORES.apoio,
        500
      )
    );
    INICIOS_ASSINATURAS.forEach((inicio, i) => {
      const linha = topo + altura * 0.085 * (i + 1);
      maquete.tracar(
        criarAssinatura(x + margem, linha - 2, largura * 0.5, i + 1),
        trecho(tempo, inicio, inicio + 0.6),
        CORES.cobalto,
        1.3
      );
    });
  });
  maquete.escreverRodape(
    documento,
    "Registrada",
    "em seu nome",
    CORES.cobalto,
    trecho(tempo, 8.6, 9.2)
  );
}

/** Posse sem escritura: o único terreno sem matrícula da quadra ganha a sua. */
export const cenaUsucapiao: Cena = {
  meiaLargura: MEIA_LARGURA,
  meiaProfundidade: MEIA_PROFUNDIDADE,
  giro: -0.4,
  alturaReservada: 15,
  possuiFolha: true,
  inclinacoes: [0.72, 1.06],
  fins: [1.8, 4.6, 8, 11],
  calcularInclinacao: (tempo) =>
    misturar(
      0.72,
      1.06,
      trecho(tempo, 4.6, 5.9) - trecho(tempo, 8.2, 9.6) * 0.85
    ),
  desenhar(maquete, tempo) {
    const { camera, noChao, pintarChao, comOpacidade } = maquete;
    const fio = maquete.espessuraDoFio();

    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE);
    pintarChao(
      [
        [-MEIA_LARGURA, FRENTE + 1.6],
        [LATERAL + 1.6, FRENTE + 1.6],
        [LATERAL + 1.6, fundo],
        [MEIA_LARGURA, fundo],
        [MEIA_LARGURA, MEIA_PROFUNDIDADE],
        [-MEIA_LARGURA, MEIA_PROFUNDIDADE],
      ],
      CORES.rua
    );
    for (const vizinho of vizinhos) pintarChao(vizinho, CORES.regular);
    pintarChao(ocupado, CORES.regular, trecho(tempo, 8.4, 9.2));
    for (const canteiro of canteiros) pintarChao(canteiro, "#CBD6C3");
    vizinhosDeDivisa.forEach((vizinho, i) =>
      comOpacidade(1 - trecho(tempo, 8, 8.6), () =>
        maquete.tracar(
          noChao(fechar(vizinho)),
          trecho(tempo, INICIOS_ASSINATURAS[i], INICIOS_ASSINATURAS[i] + 0.6),
          CORES.cobalto,
          fio * 1.6
        )
      )
    );
    maquete.desenharSombras({ casas, arvores });
    maquete.desenharObjetos({ casas, arvores, muros });

    comOpacidade(1 - trecho(tempo, 8.2, 9), () => {
      maquete.tracar(
        noChao(fechar(ocupado), 1.6),
        trecho(tempo, 2.2, 4.1),
        CORES.campo,
        Math.max(1.8, camera.escala * 0.2)
      );
      ocupado.forEach((ponto, i) =>
        maquete.desenharMarco(
          ponto,
          trecho(tempo, 1.9 + i * 0.5, 2.4 + i * 0.5, chegada)
        )
      );
    });

    for (const vizinho of [...vizinhos].sort(
      (a, b) => calcularCentro(a)[1] - calcularCentro(b)[1]
    )) {
      maquete.desenharFicha({ lote: vizinho });
    }
    desenharFichaAusente(maquete, 1 - trecho(tempo, 8.8, 9.3));
    maquete.desenharFicha({
      lote: ocupado,
      opacidade: trecho(tempo, 8.8, 9.3),
      largura:
        Math.max(27, camera.escala * 5) *
        misturar(1.45, 1, trecho(tempo, 8.8, 9.9, chegada)),
    });
    desenharPlanta(maquete, tempo);
  },
};
