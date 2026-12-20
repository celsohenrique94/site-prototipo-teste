import {
  chegada,
  criarCasa,
  criarSorteio,
  fechar,
  misturarPontos,
  plantarArvores,
  trecho,
  type Poligono,
  type Ponto,
} from "@/lib/casos-imovel/geometria";
import { CORES, type Maquete } from "@/lib/casos-imovel/maquete";
import { misturar } from "@/lib/cena-terreno/matematica";
import type { CenaCabecalho } from "../cena";
import { criarRetangulo, desenharVolume } from "../volumes";

const MEIA_LARGURA = 40;
const MEIA_PROFUNDIDADE = 25;
const ALTURA_DA_OBRA = 9;
const ALTURA_DA_FOLHA = 8;

const LOTE = criarRetangulo(-4, -2, 36, 22);
const OBRA = criarRetangulo(6, 2, 26, 15);
const RUAS = [
  criarRetangulo(-16.5, -11.5, -10.5, MEIA_PROFUNDIDADE),
  criarRetangulo(-16.5, -11.5, MEIA_LARGURA, -5.5),
];

interface Orgao {
  nome: string;
  terreno: Poligono;
  predio: Poligono;
  altura: number;
  posicaoDoNome: Ponto;
}

const ORGAOS: Orgao[] = [
  {
    nome: "Prefeitura",
    terreno: criarRetangulo(-39, -4.5, -18, 24),
    predio: criarRetangulo(-35, 3, -23, 12),
    altura: 6,
    posicaoDoNome: [-28.5, 17.6],
  },
  {
    nome: "Meio ambiente",
    terreno: criarRetangulo(-39, -24, -18, -6),
    predio: criarRetangulo(-34, -22, -23, -14),
    altura: 4.5,
    posicaoDoNome: [-28.5, -10],
  },
  {
    nome: "Concessionárias",
    terreno: criarRetangulo(-8, -24, 28, -13),
    predio: criarRetangulo(0, -23, 20, -17.5),
    altura: 4.5,
    posicaoDoNome: [10, -14.9],
  },
];

/** Caminho da folha: cada trecho termina numa parada. */
const TRAJETOS: { pontos: Poligono; inicio: number; fim: number }[] = [
  {
    pontos: [
      [-4, 10],
      [-13.5, 10],
    ],
    inicio: 1.3,
    fim: 2.1,
  },
  {
    pontos: [
      [-13.5, 10],
      [-13.5, -8.5],
    ],
    inicio: 2.9,
    fim: 3.8,
  },
  {
    pontos: [
      [-13.5, -8.5],
      [10, -8.5],
    ],
    inicio: 4.6,
    fim: 5.6,
  },
  {
    pontos: [
      [10, -8.5],
      [31, -8.5],
      [31, -2],
    ],
    inicio: 6.4,
    fim: 7.2,
  },
];

const arvores = plantarArvores({
  sorte: criarSorteio(9),
  quantidade: 26,
  meiaLargura: MEIA_LARGURA,
  meiaProfundidade: MEIA_PROFUNDIDADE,
  casas: [],
  ocupado: (x, y) => {
    const dentro = ([[x0, y0], , [x1, y1]]: Poligono, folga: number) =>
      x > x0 - folga && x < x1 + folga && y > y0 - folga && y < y1 + folga;
    return (
      RUAS.some((rua) => dentro(rua, 2.4)) ||
      ORGAOS.some(
        ({ predio, posicaoDoNome: [nomeX, nomeY] }) =>
          dentro(predio, 2.4) ||
          // A copa da árvore sobe na tela: a folga maior é para quem está à frente do nome.
          (Math.abs(x - nomeX) < 13 && y > nomeY - 3.6 && y < nomeY + 13)
      ) ||
      dentro(OBRA, 4)
    );
  },
});

const sombrasDosPredios = ORGAOS.map(({ predio, altura }) => {
  const [[x0, y0], , [x1, y1]] = predio;
  return criarCasa({
    x: (x0 + x1) / 2,
    y: (y0 + y1) / 2,
    largura: x1 - x0,
    profundidade: y1 - y0,
    giro: 0,
    altura: altura - 1,
  });
});

const instanteDoVisto = (indice: number) => TRAJETOS[indice].fim + 0.25;

function calcularPosicaoDaFolha(tempo: number): Ponto {
  let posicao = TRAJETOS[0].pontos[0];
  for (const { pontos, inicio, fim } of TRAJETOS) {
    const andamento = trecho(tempo, inicio, fim) * (pontos.length - 1);
    if (!andamento) break;
    const parte = Math.min(pontos.length - 2, Math.floor(andamento));
    posicao = misturarPontos(
      pontos[parte],
      pontos[parte + 1],
      andamento - parte
    );
  }
  return posicao;
}

/** O prédio aprovado só no papel: arestas tracejadas que se firmam com a liberação. */
function desenharObraNoPapel(maquete: Maquete, tempo: number) {
  const { ctx, noChao } = maquete;
  const liberada = trecho(tempo, 7.4, 8.4);
  const fio = maquete.espessuraDoFio() * 1.2;
  const base = noChao(OBRA);
  const topo = noChao(OBRA, ALTURA_DA_OBRA);

  maquete.comOpacidade(trecho(tempo, 0.2, 1), () => {
    maquete.comOpacidade(0.25 + 0.65 * liberada, () =>
      desenharVolume(maquete, [OBRA], {
        base: 0,
        altura: ALTURA_DA_OBRA,
        corTopo: "#FFFFFF",
      })
    );
    ctx.save();
    if (liberada < 1) ctx.setLineDash([fio * 3.2, fio * 3.2]);
    for (const aresta of [
      fechar(topo),
      [base[3], base[2]],
      [base[0], base[3]],
      ...[0, 2, 3].map((i): Poligono => [base[i], topo[i]]),
    ]) {
      maquete.contornar(aresta, CORES.cobalto, fio);
    }
    ctx.restore();
  });
}

function desenharFolha(maquete: Maquete, tempo: number) {
  const { camera, projetar, pintarForma, contornar, tracar } = maquete;
  const surgiu = trecho(tempo, 0.5, 1.2, chegada);
  const posicao = calcularPosicaoDaFolha(tempo);
  const largura = Math.max(40, camera.escala * 9);
  const altura = largura * 1.34;
  const pe = projetar(...posicao);
  const topo = projetar(...posicao, ALTURA_DA_FOLHA * surgiu);
  const x = topo[0] - largura / 2;
  const y = topo[1] - altura;

  maquete.comOpacidade(surgiu, () => {
    contornar([topo, pe], CORES.cobalto, 1.4);
    maquete.comSombra(12, 5, "rgba(11,13,60,.35)", () =>
      maquete.pintarFolha(x, y, largura, altura)
    );
    const planta = maquete.reduzir(OBRA, [
      x + largura * 0.18,
      y + altura * 0.12,
      largura * 0.6,
      altura * 0.28,
    ]);
    pintarForma(planta, "rgba(29,39,122,.16)");
    contornar(fechar(planta), CORES.cobalto, 1.3);

    const lado = largura * 0.13;
    ORGAOS.forEach((_orgao, i) => {
      const esquerda = x + largura * 0.16;
      const linha = y + altura * (0.5 + i * 0.16);
      const visto = trecho(
        tempo,
        instanteDoVisto(i),
        instanteDoVisto(i) + 0.4
      );
      const quadro: Poligono = [
        [esquerda, linha],
        [esquerda + lado, linha],
        [esquerda + lado, linha + lado],
        [esquerda, linha + lado],
      ];
      contornar(fechar(quadro), "#B9BFD6", 1);
      pintarForma(
        [
          [esquerda + lado * 1.7, linha + lado * 0.32],
          [x + largura * 0.84, linha + lado * 0.32],
          [x + largura * 0.84, linha + lado * 0.68],
          [esquerda + lado * 1.7, linha + lado * 0.68],
        ],
        "#B9BFD6"
      );
      tracar(
        [
          [esquerda + lado * 0.1, linha + lado * 0.45],
          [esquerda + lado * 0.42, linha + lado * 0.85],
          [esquerda + lado * 1.15, linha - lado * 0.15],
        ],
        visto,
        CORES.cobalto,
        Math.max(1.8, largura * 0.035)
      );
    });
  });
}

/** O projeto passa por cada órgão, recebe os vistos e volta liberando a obra. */
export const aprovacoes: CenaCabecalho = {
  duracao: 8.6,
  calcularVista(tempo, compacta) {
    const chegando = trecho(tempo, 0, 7);
    return {
      giro: -0.42,
      inclinacao: misturar(0.72, 0.82, chegando),
      largura: compacta ? 100 : 114,
      foco: [compacta ? 0 : 4, 0],
      descida: compacta ? 1 : 1.5,
    };
  },
  desenhar(maquete, tempo) {
    const { noChao, pintarChao, contornar } = maquete;
    const fio = maquete.espessuraDoFio();
    const liberada = trecho(tempo, 7.2, 8.2);

    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE);
    for (const rua of RUAS) pintarChao(rua, CORES.rua);
    pintarChao(LOTE, CORES.regular, liberada);
    contornar(noChao(fechar(LOTE)), CORES.cobalto, fio * 1.35);
    ORGAOS.forEach(({ terreno }, i) => {
      const inicio = instanteDoVisto(i);
      pintarChao(terreno, CORES.regular, trecho(tempo, inicio, inicio + 0.6));
    });
    maquete.desenharSombras({ casas: sombrasDosPredios, arvores });

    for (const { pontos, inicio, fim } of TRAJETOS) {
      maquete.tracar(
        noChao(pontos),
        trecho(tempo, inicio, fim),
        CORES.cobalto,
        fio * 1.8
      );
    }
    for (const { nome, posicaoDoNome } of ORGAOS) {
      maquete.escreverNoChao(nome, posicaoDoNome, 3.1, 1);
    }

    for (const { predio, altura } of [...ORGAOS].reverse()) {
      desenharVolume(maquete, [predio], {
        base: 0,
        altura,
        corTopo: "#FFFFFF",
      });
    }
    maquete.desenharObjetos({ casas: [], arvores });
    desenharObraNoPapel(maquete, tempo);
    desenharFolha(maquete, tempo);
  },
};
