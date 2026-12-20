import {
  chegada,
  criarCasa,
  criarSorteio,
  fechar,
  plantarArvores,
  trecho,
  type Poligono,
  type Ponto,
} from "@/lib/casos-imovel/geometria";
import { CORES, type Maquete } from "@/lib/casos-imovel/maquete";
import { misturar } from "@/lib/cena-terreno/matematica";
import type { CenaCabecalho } from "../cena";
import {
  calcularEspessuraDaMedicao,
  calcularProximidade,
  criarRetangulo,
  desenharVolume,
} from "../volumes";

const MEIA_LARGURA = 30;
const MEIA_PROFUNDIDADE = 20;
const ESQUERDA = -6;
const FRENTE = 6;
const ALTURA_DO_PISO = 4;
const ESPESSURA_DA_LAJE = 0.45;
const TOTAL_DE_PISOS = 3;
const DURACAO_DO_PISO = 1.9;
/** Piso em que os pilares da frente nascem fora do lugar e são corrigidos. */
const PISO_CORRIGIDO = 1;
const DESVIO = 1.7;

const PLANTA = criarRetangulo(ESQUERDA, -7, 16, FRENTE);
const EIXOS = [-5.4, 1.6, 8.4, 15.4].flatMap((x) =>
  [-6.4, 5.4].map((y): Ponto => [x, y])
);
const CANTEIRO = criarRetangulo(-9, -10, 19, 10);

const arvores = plantarArvores({
  sorte: criarSorteio(14),
  quantidade: 22,
  meiaLargura: MEIA_LARGURA,
  meiaProfundidade: MEIA_PROFUNDIDADE,
  casas: [],
  ocupado: (x, y) =>
    (x > -11 && x < 21 && y > -12 && y < 12) || y > 12 || (x < -8 && y > -3),
});

const sombraDaObra = criarCasa({
  x: 5,
  y: -0.5,
  largura: 22,
  profundidade: 13,
  giro: 0,
  altura: 0,
});

const inicioDoPiso = (piso: number) => 0.8 + piso * DURACAO_DO_PISO;

function calcularPiso(tempo: number, piso: number) {
  const inicio = inicioDoPiso(piso);
  const corrigido =
    piso === PISO_CORRIGIDO ? trecho(tempo, inicio + 0.95, inicio + 1.35) : 1;
  return {
    pilares: trecho(tempo, inicio, inicio + 0.5, chegada),
    medido: trecho(tempo, inicio + 0.45, inicio + 0.95),
    corrigido,
    laje: trecho(tempo, inicio + 1.3, inicio + 1.6),
    conferido: trecho(tempo, inicio + 1.55, inicio + 1.9),
  };
}

/** O volume do projeto, tracejado: é com ele que a obra é comparada. */
function desenharProjeto(maquete: Maquete, opacidade: number) {
  const { ctx, noChao } = maquete;
  const fio = maquete.espessuraDoFio() * 1.1;
  const niveis = Array.from({ length: TOTAL_DE_PISOS + 1 }, (_, i) =>
    noChao(PLANTA, i * ALTURA_DO_PISO)
  );
  const topo = niveis[TOTAL_DE_PISOS];
  maquete.comOpacidade(opacidade, () => {
    ctx.save();
    ctx.setLineDash([fio * 3, fio * 3]);
    for (const linha of [
      fechar(topo),
      ...niveis.slice(0, -1).map(([fundo, , direita, esquerda]): Poligono => [
        fundo,
        esquerda,
        direita,
      ]),
      ...[0, 2, 3].map((i): Poligono => [niveis[0][i], topo[i]]),
    ]) {
      maquete.contornar(linha, "#7D8EE8", fio);
    }
    ctx.restore();
  });
}

function desenharPilares(
  maquete: Maquete,
  base: number,
  altura: number,
  desvio: number
) {
  const lado = 0.5;
  [...EIXOS]
    .sort(
      (a, b) =>
        calcularProximidade(maquete, a) - calcularProximidade(maquete, b)
    )
    .forEach(([x, y]) => {
      const pilarY = y > 0 ? y + desvio : y;
      desenharVolume(
        maquete,
        [criarRetangulo(x - lado, pilarY - lado, x + lado, pilarY + lado)],
        { base, altura, corTopo: "#FFFFFF" }
      );
    });
}

function desenharJanelas(maquete: Maquete, base: number) {
  const { projetar, pintarForma } = maquete;
  const face = (inicio: Ponto, fim: Ponto, cor: string) =>
    pintarForma(
      [
        projetar(...inicio, base + 1.1),
        projetar(...fim, base + 1.1),
        projetar(...fim, base + 2.8),
        projetar(...inicio, base + 2.8),
      ],
      cor
    );
  for (let i = 0; i < 5; i++) {
    const x = ESQUERDA + 1.4 + i * 4.1;
    face([x, FRENTE], [x + 2.7, FRENTE], "rgba(29,39,122,.34)");
  }
  for (let i = 0; i < 3; i++) {
    const y = -5.8 + i * 4;
    face([ESQUERDA, y], [ESQUERDA, y + 2.4], "rgba(29,39,122,.2)");
  }
}

function desenharPiso(maquete: Maquete, tempo: number, piso: number) {
  const { pilares, medido, corrigido, laje } = calcularPiso(tempo, piso);
  const base = piso * ALTURA_DO_PISO;
  const peDireito = ALTURA_DO_PISO - ESPESSURA_DA_LAJE;
  const inicioDaParede = 6.6 + piso * 0.2;
  const parede =
    peDireito * trecho(tempo, inicioDaParede, inicioDaParede + 0.6);

  desenharPilares(maquete, base, peDireito * pilares, DESVIO * (1 - corrigido));
  desenharVolume(maquete, [PLANTA], {
    base,
    altura: parede,
    corTopo: "#F7F8FC",
  });
  if (parede >= peDireito * 0.98) desenharJanelas(maquete, base);

  maquete.comOpacidade(1 - trecho(laje, 0, 1), () =>
    maquete.tracar(
      maquete.noChao(fechar(PLANTA), base + peDireito),
      medido,
      CORES.campo,
      calcularEspessuraDaMedicao(maquete)
    )
  );
  maquete.comOpacidade(laje, () =>
    desenharVolume(maquete, [PLANTA], {
      base: base + peDireito,
      altura: ESPESSURA_DA_LAJE * laje,
      corTopo: "#FFFFFF",
    })
  );
}

/** A folha do projeto, com a fachada: cada piso conferido é preenchido e recebe o visto. */
function desenharConferencia(maquete: Maquete, tempo: number) {
  const { camera, projetar, pintarForma, contornar, tracar } = maquete;
  const surgiu = trecho(tempo, 0.2, 0.8, chegada);
  const largura = Math.max(62, camera.escala * 13);
  const altura = largura * 1.22;
  const pe = projetar(-20, 6);
  const topo = projetar(-20, 6, 3.4 * surgiu);
  const x = topo[0] - largura / 2;
  const y = topo[1] - altura;
  const fio = Math.max(1.2, largura * 0.014);

  maquete.comOpacidade(surgiu, () => {
    contornar([topo, pe], CORES.cobalto, 1.4);
    maquete.comSombra(14, 6, "rgba(11,13,60,.35)", () =>
      maquete.pintarFolha(x, y, largura, altura)
    );
    const esquerda = x + largura * 0.14;
    const larguraDaFachada = largura * 0.5;
    const alturaDoPiso = altura * 0.2;
    const chao = y + altura * 0.84;

    for (let piso = 0; piso < TOTAL_DE_PISOS; piso++) {
      const { conferido } = calcularPiso(tempo, piso);
      const baixo = chao - piso * alturaDoPiso;
      const alto = baixo - alturaDoPiso;
      const quadro: Poligono = [
        [esquerda, alto],
        [esquerda + larguraDaFachada, alto],
        [esquerda + larguraDaFachada, baixo],
        [esquerda, baixo],
      ];
      maquete.comOpacidade(conferido, () => pintarForma(quadro, CORES.regular));
      contornar(fechar(quadro), CORES.cobalto, fio);
      for (let i = 0; i < 3; i++) {
        const janela = esquerda + larguraDaFachada * (0.12 + i * 0.29);
        contornar(
          fechar([
            [janela, alto + alturaDoPiso * 0.3],
            [janela + larguraDaFachada * 0.18, alto + alturaDoPiso * 0.3],
            [janela + larguraDaFachada * 0.18, alto + alturaDoPiso * 0.7],
            [janela, alto + alturaDoPiso * 0.7],
          ]),
          CORES.cobalto,
          fio * 0.7
        );
      }
      const visto = esquerda + larguraDaFachada + largura * 0.08;
      const lado = largura * 0.13;
      const meio = (alto + baixo) / 2;
      tracar(
        [
          [visto, meio],
          [visto + lado * 0.38, meio + lado * 0.4],
          [visto + lado * 1.1, meio - lado * 0.5],
        ],
        conferido,
        CORES.cobalto,
        Math.max(2, largura * 0.032)
      );
    }
    contornar(
      [
        [x + largura * 0.08, chao],
        [x + largura * 0.7, chao],
      ],
      CORES.cobalto,
      fio * 1.6
    );
  });
}

/** Cada piso é medido, comparado com o projeto e, quando preciso, corrigido antes da laje. */
export const acompanhamento: CenaCabecalho = {
  duracao: 8,
  calcularVista(tempo, compacta) {
    const subida = trecho(tempo, 0.6, 7);
    return {
      giro: misturar(-0.46, -0.38, subida),
      inclinacao: misturar(0.72, 0.64, subida),
      largura: compacta ? 80 : 96,
      foco: [compacta ? 0 : 2, 0],
      descida: compacta ? 2.6 : 5,
    };
  },
  desenhar(maquete, tempo) {
    const { pintarChao } = maquete;
    const acabamento = trecho(tempo, 6.8, 7.8);
    const erguida = trecho(tempo, 1, 6.4);

    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE);
    pintarChao(
      criarRetangulo(-MEIA_LARGURA, 13.4, MEIA_LARGURA, MEIA_PROFUNDIDADE),
      CORES.rua
    );
    pintarChao(CANTEIRO, CORES.terraBatida, 1 - acabamento);
    pintarChao(CANTEIRO, CORES.verde, acabamento);
    maquete.desenharSombras({
      casas: [{ ...sombraDaObra, altura: 11 * erguida }],
      arvores,
    });
    maquete.desenharObjetos({ casas: [], arvores });

    desenharProjeto(
      maquete,
      trecho(tempo, 0, 0.6) * (1 - trecho(tempo, 6.4, 7.2))
    );
    for (let piso = 0; piso < TOTAL_DE_PISOS; piso++) {
      desenharPiso(maquete, tempo, piso);
    }
    desenharConferencia(maquete, tempo);
  },
};
