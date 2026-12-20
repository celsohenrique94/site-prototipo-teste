import { misturar } from "@/lib/cena-terreno/matematica";
import {
  calcularArea,
  chegada,
  criarCasa,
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

const MEIA_LARGURA = 38;
const MEIA_PROFUNDIDADE = 27;
/** No campo a maquete é reduzida: cada unidade vale 4 metros. */
const METROS_POR_UNIDADE = 4;

const propriedade: Poligono = [
  [-27, -17],
  [-2, -21],
  [23, -16],
  [26.5, 3],
  [15, 17],
  [-11, 15.5],
  [-30, 6],
];

export const areaEmHectares =
  (calcularArea(propriedade) * METROS_POR_UNIDADE ** 2) / 10000;

/** Cada cadastro começa com uma área diferente e termina com a área medida. */
const cadastros = [
  { nome: "Matrícula", diferenca: -0.31 },
  { nome: "CCIR", diferenca: 0.18 },
  { nome: "ITR", diferenca: -0.12 },
];

const casas = [
  { x: 6, y: 5, largura: 6.4, profundidade: 5, giro: 0.1, altura: 2.6 },
  { x: 14.6, y: 3.4, largura: 5, profundidade: 8, giro: 0.1, altura: 3.2 },
].map(criarCasa);

const criarLavoura = (
  origem: Ponto,
  largura: number,
  profundidade: number,
  giro: number,
  faixas: number
) => {
  const virar = (a: number, b: number): Ponto => [
    origem[0] + a * Math.cos(giro) - b * Math.sin(giro),
    origem[1] + a * Math.sin(giro) + b * Math.cos(giro),
  ];
  const retangulo = (topo: number, base: number): Poligono => [
    virar(0, topo),
    virar(largura, topo),
    virar(largura, base),
    virar(0, base),
  ];
  const passo = profundidade / faixas;
  return {
    area: retangulo(0, profundidade),
    faixas: Array.from({ length: faixas }, (_, i) =>
      retangulo(i * passo, (i + 0.5) * passo)
    ),
  };
};
const lavouras = [
  criarLavoura([-23.6, -14], 19, 11.4, -0.15, 9),
  criarLavoura([-24.4, 1.2], 22, 8.4, 0.2, 7),
];

const posicoesY = Array.from({ length: 24 }, (_, i) =>
  misturar(-MEIA_PROFUNDIDADE, MEIA_PROFUNDIDADE, i / 23)
);
const margemDoRio = (y: number) => 30.6 + 1.8 * Math.sin(y / 8) - y * 0.05;
const rio: Poligono = [
  ...posicoesY.map((y): Ponto => [margemDoRio(y), y]),
  ...posicoesY.map((y): Ponto => [margemDoRio(y) + 3.4, y]).reverse(),
];
const posicoesX = Array.from({ length: 24 }, (_, i) =>
  misturar(-MEIA_LARGURA, 30.5, i / 23)
);
const eixoDaEstrada = (x: number) => 21.2 + 1.1 * Math.sin(x / 9);
const estrada: Poligono = [
  ...posicoesX.map((x): Ponto => [x, eixoDaEstrada(x) - 1.5]),
  ...posicoesX.map((x): Ponto => [x, eixoDaEstrada(x) + 1.5]).reverse(),
];

const sorte = criarSorteio(42);
const opcoesPlantio = {
  sorte,
  meiaLargura: MEIA_LARGURA,
  meiaProfundidade: MEIA_PROFUNDIDADE,
  casas,
};
const mata = plantarArvores({
  ...opcoesPlantio,
  quantidade: 24,
  ocupado: (x, y) =>
    x < -1 || x > 24 || y < -17.5 || y > -3 || y < -20 + x * 0.16,
});
const arvoresSoltas = plantarArvores({
  ...opcoesPlantio,
  quantidade: 16,
  ocupado: (x, y) =>
    (x > -33 && x < 29 && y > -23 && y < 20.5) ||
    Math.abs(y - eixoDaEstrada(x)) < 3.2 ||
    Math.abs(x - margemDoRio(y) - 1.7) < 3.4,
});
const arvores = [...mata, ...arvoresSoltas];

/** Linha de divisa que treme, porque ninguém sabe ao certo onde ela passa. */
function desenharDivisaIncerta(maquete: Maquete, tempo: number) {
  const incerta = fechar(
    propriedade.map(([x, y], i): Ponto => [
      x + 1.5 * Math.sin(tempo * 2.1 + i * 2.3),
      y + 1.5 * Math.cos(tempo * 1.7 + i * 1.9),
    ])
  );
  maquete.comOpacidade(1 - trecho(tempo, 2, 3), () => {
    maquete.ctx.setLineDash([7, 7]);
    maquete.contornar(
      maquete.noChao(incerta),
      CORES.apoio,
      Math.max(1.6, maquete.camera.escala * 0.2)
    );
  });
}

function desenharCadastros(maquete: Maquete, tempo: number) {
  const { camera, noChao, comOpacidade, contornar } = maquete;
  const documento = maquete.desenharDocumento({
    proporcao: 1.28,
    larguraMinima: 130,
    afastamento: 46,
  });
  const { x, y, largura, altura, margem, corpo } = documento;

  const espaco: [number, number, number, number] = [
    x + margem,
    y + margem,
    largura - 2 * margem,
    altura * 0.42,
  ];
  const noPapel = maquete.reduzir(propriedade, espaco);
  const subiu = trecho(tempo, 5.6, 6.9);
  const espessura = Math.max(1.8, camera.escala * 0.2);
  comOpacidade(1 - subiu, () => {
    maquete.ctx.setLineDash([4, 4]);
    contornar(fechar(noPapel), "#9AA0B5", 1.4);
  });
  comOpacidade(0.16 * trecho(tempo, 6.8, 7.3), () =>
    maquete.pintarForma(noPapel, CORES.cobalto)
  );
  if (subiu > 0) {
    const noTerreno = noChao(propriedade);
    contornar(
      fechar(
        noTerreno.map((ponto, i) => misturarPontos(ponto, noPapel[i], subiu))
      ),
      CORES.cobalto,
      espessura
    );
  }
  const [centroX, centroY] = [x + largura / 2, y + margem + altura * 0.21];
  maquete.tracar(
    [
      [centroX - corpo * 0.8, centroY],
      [centroX - corpo * 0.15, centroY + corpo * 0.65],
      [centroX + corpo * 1.05, centroY - corpo * 0.7],
    ],
    trecho(tempo, 7.2, 7.7),
    CORES.cobalto,
    espessura * 1.2
  );

  cadastros.forEach(({ nome, diferenca }, i) => {
    const atualizado = trecho(tempo, 8.4 + i * 0.45, 9.1 + i * 0.45);
    const linha = y + altura - margem - corpo * 1.55 * (2 - i);
    maquete.escrever(
      nome,
      x + margem,
      linha,
      corpo * 0.92,
      CORES.apoio,
      500
    );
    maquete.escrever(
      `${formatarNumero(areaEmHectares + diferenca * (1 - atualizado))} ha`,
      x + largura - margem,
      linha,
      corpo * 0.96,
      atualizado > 0.5 ? CORES.cobalto : CORES.tinta,
      700,
      "right"
    );
  });
}

/** Imóvel rural: marcos medidos um a um e os três cadastros com a mesma área. */
export const cenaRural: Cena = {
  meiaLargura: MEIA_LARGURA,
  meiaProfundidade: MEIA_PROFUNDIDADE,
  giro: -0.4,
  alturaReservada: 11,
  possuiFolha: true,
  inclinacoes: [0.74, 1.12],
  fins: [2, 5.4, 8, 11],
  calcularInclinacao: (tempo) =>
    misturar(
      0.74,
      1.12,
      trecho(tempo, 5.2, 6.6) - trecho(tempo, 8.2, 9.6) * 0.8
    ),
  desenhar(maquete, tempo) {
    const { camera, noChao, pintarChao, comOpacidade } = maquete;
    const espessura = Math.max(1.8, camera.escala * 0.24);
    const fechada = trecho(tempo, 5.2, 5.8);

    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE);
    pintarChao(estrada, CORES.terraBatida);
    pintarChao(rio, "#C9D6EE");
    pintarChao(propriedade, CORES.regular, trecho(tempo, 8.6, 9.6));
    for (const { area, faixas } of lavouras) {
      pintarChao(area, CORES.verde);
      for (const faixa of faixas) pintarChao(faixa, "#CFDAC8");
    }
    desenharDivisaIncerta(maquete, tempo);
    comOpacidade(fechada, () =>
      maquete.contornar(noChao(fechar(propriedade)), CORES.cobalto, espessura)
    );
    maquete.desenharSombras({ casas, arvores });
    comOpacidade(1 - fechada, () =>
      maquete.tracar(
        noChao(fechar(propriedade)),
        trecho(tempo, 2.4, 5),
        CORES.campo,
        espessura
      )
    );
    maquete.desenharObjetos({ casas, arvores });
    comOpacidade(1 - trecho(tempo, 8, 8.8), () =>
      propriedade.forEach((ponto, i) =>
        maquete.desenharMarco(
          ponto,
          trecho(tempo, 2.1 + i * 0.4, 2.6 + i * 0.4, chegada)
        )
      )
    );
    desenharCadastros(maquete, tempo);
  },
};
