import {
  criarCasa,
  fechar,
  type Arvore,
  type Casa,
  type Poligono,
  type Ponto,
} from "@/lib/casos-imovel/geometria";
import { CORES, type Maquete } from "@/lib/casos-imovel/maquete";
import type { Vista } from "../cena";
import {
  calcularProximidade,
  criarRetangulo,
  desenharVolume,
} from "../volumes";

export type Retangulo = [x0: number, y0: number, x1: number, y1: number];

export interface Peca {
  ponto: Ponto;
  desenhar: () => void;
}

export const linear = (valor: number) => valor;

export const criarVista = (ajustes: Partial<Vista> = {}): (() => Vista) => {
  const vista: Vista = {
    giro: -0.4,
    inclinacao: 0.7,
    largura: 70,
    foco: [0, 0],
    descida: 1.6,
    ...ajustes,
  };
  return () => vista;
};

export function pintarDoFundoParaFrente(maquete: Maquete, pecas: Peca[]) {
  [...pecas]
    .sort(
      (a, b) =>
        calcularProximidade(maquete, a.ponto) -
        calcularProximidade(maquete, b.ponto)
    )
    .forEach(({ desenhar }) => desenhar());
}

export const criarPecasDeArvores = (
  maquete: Maquete,
  arvores: Arvore[]
): Peca[] =>
  arvores.map((arvore) => ({
    ponto: [arvore.x, arvore.y],
    desenhar: () =>
      maquete.desenharObjetos({ casas: [], arvores: [arvore] }),
  }));

export const criarPecasDeCasas = (maquete: Maquete, casas: Casa[]): Peca[] =>
  casas.map((casa) => ({
    ponto: [casa.x, casa.y],
    desenhar: () => maquete.desenharObjetos({ casas: [casa], arvores: [] }),
  }));

/** Casa invisível que só projeta a sombra de um prédio. */
export const criarSombraDePredio = (
  [x0, y0, x1, y1]: Retangulo,
  altura: number
): Casa =>
  criarCasa({
    x: (x0 + x1) / 2,
    y: (y0 + y1) / 2,
    largura: x1 - x0,
    profundidade: y1 - y0,
    giro: 0,
    altura,
  });

function distribuirJanelas(inicio: number, fim: number): [number, number][] {
  const total = Math.max(1, Math.floor((fim - inicio) / 2.6));
  const passo = (fim - inicio) / total;
  return Array.from({ length: total }, (_, i) => [
    inicio + passo * (i + 0.22),
    inicio + passo * (i + 0.78),
  ]);
}

/** Janelas de um andar nas duas faces voltadas para quem olha. */
export function desenharJanelas(
  maquete: Maquete,
  [x0, y0, x1, y1]: Retangulo,
  piso: number,
  alturaDoAndar = 3.2
) {
  const { projetar, pintarForma } = maquete;
  const peitoril = piso + alturaDoAndar * 0.3;
  const verga = piso + alturaDoAndar * 0.74;
  const pintar = (inicio: Ponto, fim: Ponto, cor: string) =>
    pintarForma(
      [
        projetar(...inicio, peitoril),
        projetar(...fim, peitoril),
        projetar(...fim, verga),
        projetar(...inicio, verga),
      ],
      cor
    );
  for (const [a, b] of distribuirJanelas(x0, x1)) {
    pintar([a, y1], [b, y1], "rgba(29,39,122,.34)");
  }
  for (const [a, b] of distribuirJanelas(y0, y1)) {
    pintar([x0, a], [x0, b], "rgba(29,39,122,.2)");
  }
}

interface OpcoesPredio {
  andares: number;
  alturaDoAndar?: number;
  /** Quanto do prédio já subiu, de 0 a 1. */
  subida?: number;
}

export function desenharPredio(
  maquete: Maquete,
  planta: Retangulo,
  { andares, alturaDoAndar = 3.2, subida = 1 }: OpcoesPredio
) {
  const altura = andares * alturaDoAndar * subida;
  desenharVolume(maquete, [criarRetangulo(...planta)], {
    base: 0,
    altura,
    corTopo: "#FFFFFF",
  });
  for (let andar = 0; andar < andares; andar++) {
    if ((andar + 1) * alturaDoAndar > altura + 0.01) break;
    desenharJanelas(maquete, planta, andar * alturaDoAndar, alturaDoAndar);
  }
}

/** Só as arestas que se enxergam, tracejadas: o que existe apenas no papel. */
export function tracejarVolume(
  maquete: Maquete,
  planta: Retangulo,
  altura: number,
  cor: string = CORES.cobalto
) {
  const { ctx, noChao } = maquete;
  const fio = maquete.espessuraDoFio() * 1.1;
  const base = noChao(criarRetangulo(...planta));
  const topo = noChao(criarRetangulo(...planta), altura);
  ctx.save();
  ctx.setLineDash([fio * 3, fio * 3]);
  for (const aresta of [
    fechar(topo),
    [base[0], base[3], base[2]],
    ...[0, 2, 3].map((i): Poligono => [base[i], topo[i]]),
  ]) {
    maquete.contornar(aresta, cor, fio);
  }
  ctx.restore();
}

export interface AreaDaFolha {
  x: number;
  y: number;
  largura: number;
  altura: number;
}

interface OpcoesFolha {
  ponto: Ponto;
  /** Altura, em metros, em que a folha fica. */
  nivel: number;
  /** Altura em que a haste toca o que está embaixo. */
  pe?: number;
  surgiu: number;
  /** Em metros da cena. */
  largura?: number;
  /** Em pixels: garante a leitura nas telas pequenas. */
  larguraMinima?: number;
  proporcao?: number;
}

/** Folha de frente para quem olha, presa à maquete por uma haste. */
export function desenharFolhaPresa(
  maquete: Maquete,
  opcoes: OpcoesFolha,
  preencher: (folha: AreaDaFolha) => void
) {
  const {
    ponto,
    nivel,
    pe = 0,
    surgiu,
    largura: larguraEmMetros = 9,
    larguraMinima = 40,
    proporcao = 1.3,
  } = opcoes;
  if (!surgiu) return;
  const largura = Math.max(larguraMinima, maquete.camera.escala * larguraEmMetros);
  const altura = largura * proporcao;
  const inicioDaHaste = maquete.projetar(...ponto, pe);
  const topo = maquete.projetar(...ponto, pe + (nivel - pe) * surgiu);
  const folha = {
    x: topo[0] - largura / 2,
    y: topo[1] - altura,
    largura,
    altura,
  };
  maquete.comOpacidade(surgiu, () => {
    maquete.contornar([topo, inicioDaHaste], CORES.cobalto, 1.4);
    maquete.comSombra(12, 5, "rgba(11,13,60,.28)", () =>
      maquete.pintarFolha(folha.x, folha.y, largura, altura)
    );
    preencher(folha);
  });
}

export function desenharVisto(
  maquete: Maquete,
  [x, y]: Ponto,
  lado: number,
  proporcao: number,
  cor: string = CORES.cobalto
) {
  maquete.tracar(
    [
      [x - lado * 0.5, y],
      [x - lado * 0.14, y + lado * 0.36],
      [x + lado * 0.54, y - lado * 0.4],
    ],
    proporcao,
    cor,
    Math.max(1.6, lado * 0.22)
  );
}

/** Círculo com o visto: o documento saiu. */
export function desenharSelo(
  maquete: Maquete,
  [x, y]: Ponto,
  raio: number,
  proporcao: number
) {
  if (!proporcao) return;
  const { ctx } = maquete;
  ctx.beginPath();
  ctx.arc(x, y, raio * proporcao, 0, Math.PI * 2);
  ctx.fillStyle = CORES.cobalto;
  ctx.fill();
  desenharVisto(maquete, [x, y], raio * 0.95, proporcao, "#FFFFFF");
}

/** Barras cinza no lugar do texto do documento. */
export function desenharLinhasDeTexto(
  maquete: Maquete,
  { x, y, largura, altura }: AreaDaFolha,
  posicoes: number[]
) {
  const { ctx } = maquete;
  ctx.fillStyle = "#B9BFD6";
  posicoes.forEach((posicao, i) =>
    ctx.fillRect(
      x + largura * 0.18,
      y + altura * posicao,
      largura * (i === posicoes.length - 1 ? 0.38 : 0.64),
      Math.max(1.2, altura * 0.035)
    )
  );
}

/** Uma linha por item; cada uma recebe o visto quando o item é conferido. */
export function desenharListaConferida(
  maquete: Maquete,
  { x, y, largura, altura }: AreaDaFolha,
  vistos: number[],
  inicio = 0.2
) {
  const { ctx } = maquete;
  const passo = (0.9 - inicio) / vistos.length;
  vistos.forEach((visto, i) => {
    const meio = y + altura * (inicio + passo * (i + 0.5));
    ctx.fillStyle = "#B9BFD6";
    const espessura = Math.max(1.4, altura * 0.04);
    ctx.fillRect(
      x + largura * 0.4,
      meio - espessura / 2,
      largura * 0.44,
      espessura
    );
    desenharVisto(maquete, [x + largura * 0.23, meio], largura * 0.17, visto);
  });
}

/** Título curto e linhas, o rosto comum dos documentos pequenos. */
export function escreverNaFolha(
  maquete: Maquete,
  { x, y, largura, altura }: AreaDaFolha,
  titulo: string
) {
  maquete.escrever(
    titulo,
    x + largura / 2,
    y + altura * 0.22,
    Math.max(9.5, largura * 0.17),
    CORES.tinta,
    700,
    "center"
  );
}

/** Caminhão visto de lado, andando para a direita. */
export function desenharCaminhao(maquete: Maquete, x: number, y: number) {
  const caixa = (retangulo: Retangulo, base: number, altura: number) =>
    desenharVolume(maquete, [criarRetangulo(...retangulo)], {
      base,
      altura,
      corTopo: "#FFFFFF",
    });
  caixa([x + 1.4, y - 1, x + 3, y + 1], 0.3, 2);
  caixa([x - 3, y - 1.1, x + 1.1, y + 1.1], 0.5, 1.6);
}

export function desenharCarro(maquete: Maquete, x: number, y: number) {
  const caixa = (retangulo: Retangulo, base: number, altura: number) =>
    desenharVolume(maquete, [criarRetangulo(...retangulo)], {
      base,
      altura,
      corTopo: "#FFFFFF",
    });
  caixa([x - 1.9, y - 0.8, x + 1.9, y + 0.8], 0.2, 0.8);
  caixa([x - 1, y - 0.7, x + 0.9, y + 0.7], 1, 0.6);
}
