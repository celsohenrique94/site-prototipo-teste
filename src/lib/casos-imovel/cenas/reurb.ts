import { misturar } from "@/lib/cena-terreno/matematica";
import {
  calcularCentro,
  chegada,
  criarCasa,
  criarSorteio,
  entre,
  fechar,
  plantarArvores,
  trecho,
  type Poligono,
  type Ponto,
} from "../geometria";
import { CORES, type Cena, type Maquete } from "../maquete";

const MEIA_LARGURA = 42;
const MEIA_PROFUNDIDADE = 28;
const MEIA_RUA = 3.3;
const TRAVESSA = { inicio: -6.4, fim: -0.6 };
const sorte = criarSorteio(11);

const eixoDaRua = (x: number) =>
  2.1 * Math.sin(x / 17) + 0.6 * Math.sin(x / 7 + 1);

function criarFileira(limites: number[], lado: number): Poligono[] {
  // As laterais junto à travessa ficam retas, para coincidir com a guia.
  const desviar = (x: number) =>
    Math.abs(x + 3.5) < 3 ? x : x + Math.sin(x * 1.7) * 1.1;
  const fundo = (x: number) => lado * (25.2 + Math.sin(x * 0.9) * 0.9);
  return limites.slice(0, -1).map((inicio, i) => {
    const fim = limites[i + 1];
    const frente = Array.from({ length: 9 }, (_, n): Ponto => {
      const x = misturar(inicio, fim, n / 8);
      return [x, eixoDaRua(x) + lado * MEIA_RUA];
    });
    return [
      ...frente,
      [entre(desviar(fim), -40, 40), fundo(fim)],
      [entre(desviar(inicio), -40, 40), fundo(inicio)],
    ];
  });
}

const lotes = [
  ...criarFileira([-40, -28.6, -17.2, TRAVESSA.inicio], -1),
  ...criarFileira([TRAVESSA.fim, 11.6, 25, 40], -1),
  ...criarFileira([-40, -27, -14.6, -1.6, 11, 24], 1),
];
const [praca] = criarFileira([24, 40], 1);

const casas = lotes.flatMap((lote, i) => {
  const [centroX, centroY] = calcularCentro(lote);
  const largura = 6.4 + sorte() * 2;
  const profundidade = 7 + sorte() * 2.4;
  const principal = criarCasa({
    x: centroX + (sorte() - 0.5) * 1.4,
    y: centroY - Math.sign(centroY) * (1.2 + sorte() * 2),
    largura,
    profundidade,
    giro: (sorte() - 0.5) * 0.34,
    altura: sorte() > 0.72 ? 5.4 : 2.9,
  });
  if (i % 3 !== 1) return [principal];
  const edicula = criarCasa({
    x: principal.x + (sorte() > 0.5 ? 1 : -1) * 1.6,
    y: principal.y + Math.sign(centroY) * 7.6,
    largura: 3.6,
    profundidade: 3.4,
    giro: principal.giro + 0.12,
    altura: 2.2,
  });
  return [principal, edicula];
});

/** Na fileira da frente o número vai no fundo do lote, onde nada o cobre. */
const numeros = lotes.map((lote): Ponto =>
  calcularCentro(lote)[1] > 0
    ? [(lote[9][0] + lote[10][0]) / 2 + 3.2, 22.8]
    : [lote[4][0], lote[4][1] - 2.2]
);

const arvores = plantarArvores({
  sorte,
  quantidade: 40,
  meiaLargura: MEIA_LARGURA,
  meiaProfundidade: MEIA_PROFUNDIDADE,
  casas,
  ocupado: (x, y) =>
    numeros.some(([nx, ny]) => Math.hypot(nx - x, (ny - y) * 0.75) < 3.8) ||
    Math.abs(y - eixoDaRua(x)) < MEIA_RUA + 2.2 ||
    (x > -8.4 && x < 1.4 && y < 0),
});

const posicoesX = Array.from(
  { length: 61 },
  (_, i) => -MEIA_LARGURA + (i * 2 * MEIA_LARGURA) / 60
);
const borda = (lado: number, distancia: (x: number) => number): Poligono =>
  posicoesX.map((x) => [x, eixoDaRua(x) + lado * distancia(x)]);

const trilha: Poligono = [
  ...borda(-1, (x) => 2.5 + 0.6 * Math.sin(x * 0.8) + 0.35 * Math.sin(x * 2.3)),
  ...borda(
    1,
    (x) => 2.6 + 0.55 * Math.sin(x * 0.9 + 2) + 0.3 * Math.sin(x * 2.1)
  ).reverse(),
];
const posicoesY = Array.from({ length: 16 }, (_, i) =>
  misturar(-MEIA_PROFUNDIDADE, 0, i / 15)
);
const beco: Poligono = [
  ...posicoesY.map((y): Ponto => [-5.1 + 0.5 * Math.sin(y * 0.7), y]),
  ...posicoesY
    .map((y): Ponto => [-1.8 + 0.45 * Math.sin(y * 0.9 + 1), y])
    .reverse(),
];

const guiaDoFundo = borda(-1, () => MEIA_RUA);
const guiaDaFrente = borda(1, () => MEIA_RUA);
const ruaPrincipal = [...guiaDoFundo, ...[...guiaDaFrente].reverse()];
const esquinas = [TRAVESSA.inicio, TRAVESSA.fim].map((x): Ponto => [
  x,
  eixoDaRua(x) - MEIA_RUA,
]);
const travessa: Poligono = [
  [TRAVESSA.inicio, -MEIA_PROFUNDIDADE],
  [TRAVESSA.fim, -MEIA_PROFUNDIDADE],
  esquinas[1],
  esquinas[0],
];
const guias: Poligono[] = [
  [
    ...guiaDoFundo.filter(([x]) => x < TRAVESSA.inicio),
    esquinas[0],
    travessa[0],
  ],
  [
    ...guiaDoFundo.filter(([x]) => x > TRAVESSA.fim).reverse(),
    esquinas[1],
    travessa[1],
  ],
  guiaDaFrente,
];

const pontosMedidos = [
  ...casas.flatMap(({ cantos, altura }) =>
    cantos.map(([x, y]) => [x, y, altura])
  ),
  ...lotes.flatMap((lote) => [
    [...lote[0], 0],
    [...lote[lote.length - 1], 0],
  ]),
];

const daEsquerdaParaDireita = lotes
  .map((_, i) => i)
  .sort((a, b) => calcularCentro(lotes[a])[0] - calcularCentro(lotes[b])[0]);

function desenharVarredura(maquete: Maquete, tempo: number) {
  const { ctx, camera, projetar, comOpacidade, contornar } = maquete;
  const constante = (valor: number) => valor;
  const x = misturar(
    -MEIA_LARGURA - 2,
    MEIA_LARGURA + 2,
    trecho(tempo, 1.6, 3.9, constante)
  );

  comOpacidade(tempo > 1.6 ? 1 - trecho(tempo, 4.6, 5.8) : 0, () => {
    ctx.fillStyle = CORES.campo;
    for (const [px, py, pz] of pontosMedidos) {
      if (px >= x) continue;
      const chegou = trecho(x, px, px + 5, chegada);
      ctx.beginPath();
      ctx.arc(
        ...projetar(px, py, pz),
        Math.max(1.7, camera.escala * 0.26) * (1 + (1 - chegou) * 1.6),
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  });

  comOpacidade(trecho(tempo, 1.6, 1.9) * (1 - trecho(tempo, 3.7, 4)), () => {
    const linha = entre(x, -MEIA_LARGURA, MEIA_LARGURA);
    const pe = projetar(linha, -MEIA_PROFUNDIDADE);
    const peDaFrente = projetar(linha, MEIA_PROFUNDIDADE);
    const topoDaFrente = projetar(linha, MEIA_PROFUNDIDADE, 9);
    const topo = projetar(linha, -MEIA_PROFUNDIDADE, 9);
    const luz = ctx.createLinearGradient(...pe, ...topo);
    luz.addColorStop(0, "rgba(255,107,26,.34)");
    luz.addColorStop(1, "rgba(255,107,26,0)");
    ctx.beginPath();
    maquete.percorrer([pe, peDaFrente, topoDaFrente, topo]);
    ctx.fillStyle = luz;
    ctx.fill();
    contornar([pe, peDaFrente], CORES.campo, 2);
  });
}

/** Bairro sem registro: casas e trilhas viram ruas, lotes e matrículas. */
export const cenaReurb: Cena = {
  meiaLargura: MEIA_LARGURA,
  meiaProfundidade: MEIA_PROFUNDIDADE,
  giro: -0.42,
  alturaReservada: 9,
  possuiFolha: false,
  inclinacoes: [0.72, 1.2],
  fins: [1.6, 4.2, 7.2, 10.6],
  calcularInclinacao: (tempo) =>
    misturar(
      0.72,
      1.2,
      trecho(tempo, 4.1, 5.5) - trecho(tempo, 7.2, 8.7) * 0.82
    ),
  desenhar(maquete, tempo) {
    const { noChao, pintarChao, tracar } = maquete;
    const projetado = trecho(tempo, 4.3, 5.6);

    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE);
    pintarChao(trilha, CORES.terraBatida, 1 - projetado);
    pintarChao(beco, CORES.terraBatida, 1 - projetado);
    pintarChao(ruaPrincipal, CORES.rua, projetado);
    pintarChao(travessa, CORES.rua, projetado);
    daEsquerdaParaDireita.forEach((indice, ordem) =>
      pintarChao(
        lotes[indice],
        CORES.regular,
        trecho(tempo, 7.5 + ordem * 0.2, 8.1 + ordem * 0.2)
      )
    );
    pintarChao(praca, CORES.verde, trecho(tempo, 6.2, 7));
    maquete.desenharSombras({ casas, arvores });

    const fio = maquete.espessuraDoFio();
    for (const guia of guias) {
      tracar(noChao(guia), trecho(tempo, 4.3, 5.7), CORES.tinta, fio * 0.8);
    }
    [...daEsquerdaParaDireita.map((i) => lotes[i]), praca].forEach(
      (lote, ordem) =>
        tracar(
          noChao(fechar(lote)),
          trecho(tempo, 4.9 + ordem * 0.1, 6.1 + ordem * 0.1),
          CORES.cobalto,
          fio * 1.35
        )
    );

    maquete.desenharObjetos({ casas, arvores });
    numeros.forEach((posicao, i) =>
      maquete.escreverNoChao(
        String(i + 1),
        posicao,
        2.7,
        trecho(tempo, 6.3 + i * 0.04, 6.9 + i * 0.04)
      )
    );
    desenharVarredura(maquete, tempo);

    daEsquerdaParaDireita
      .map((indice, ordem) => ({
        lote: lotes[indice],
        chegou: trecho(tempo, 7.6 + ordem * 0.2, 8.4 + ordem * 0.2, chegada),
      }))
      .sort((a, b) => calcularCentro(a.lote)[1] - calcularCentro(b.lote)[1])
      .forEach((ficha) => maquete.desenharFicha(ficha));
  },
};
