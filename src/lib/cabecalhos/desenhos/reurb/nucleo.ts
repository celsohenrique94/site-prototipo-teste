import {
  calcularCentro,
  chegada,
  criarCasa,
  criarSorteio,
  fechar,
  plantarArvores,
  trecho,
  type Casa,
  type Poligono,
} from "@/lib/casos-imovel/geometria";
import { CORES, type Maquete } from "@/lib/casos-imovel/maquete";
import { criarRetangulo } from "../../volumes";

export const MEIA_LARGURA = 30;
export const MEIA_PROFUNDIDADE = 18;
const MEIA_RUA = 2.6;

/** As divisas nasceram sem projeto, por isso nenhuma é reta com a outra. */
const DIVISAS_DO_FUNDO: [number, number][] = [
  [-29, -29],
  [-15.4, -14],
  [0.8, -0.4],
  [14, 15.2],
  [29, 29],
];
const DIVISAS_DA_FRENTE: [number, number][] = [
  [-29, -29],
  [-13.6, -15],
  [-0.6, 1],
  [15.4, 14.2],
  [29, 29],
];

const criarFileira = (divisas: [number, number][], lado: number): Poligono[] =>
  divisas.slice(0, -1).map(([fundo, frente], i) => {
    const [proximoFundo, proximaFrente] = divisas[i + 1];
    return [
      [fundo, lado * 17],
      [proximoFundo, lado * 17],
      [proximaFrente, lado * MEIA_RUA],
      [frente, lado * MEIA_RUA],
    ];
  });

/** Quatro lotes ao fundo e quatro à frente, da esquerda para a direita. */
export const LOTES: Poligono[] = [
  ...criarFileira(DIVISAS_DO_FUNDO, -1),
  ...criarFileira(DIVISAS_DA_FRENTE, 1),
];

const sorte = criarSorteio(19);
export const CASAS: Casa[] = LOTES.map((lote, i) => {
  const [x, y] = calcularCentro(lote);
  return criarCasa({
    x: x + (sorte() - 0.5) * 1.6,
    y: y + (sorte() - 0.5) * 1.4,
    largura: 6.4 + sorte() * 1.2,
    profundidade: 6 + sorte(),
    giro: (sorte() - 0.5) * 0.3,
    altura: i % 5 === 2 ? 4.6 : 2.9,
  });
});

export const ARVORES = plantarArvores({
  sorte,
  quantidade: 14,
  meiaLargura: MEIA_LARGURA,
  meiaProfundidade: MEIA_PROFUNDIDADE,
  casas: CASAS,
  ocupado: (x, y) =>
    Math.abs(y) < MEIA_RUA + 1.8 ||
    [-14.6, 0, 14.6].some((divisa) => Math.abs(x - divisa) < 2.2),
});

const TRILHA: Poligono = [
  ...Array.from({ length: 31 }, (_, i): [number, number] => {
    const x = -MEIA_LARGURA + i * 2;
    return [x, -1.7 - 0.5 * Math.sin(x * 0.6)];
  }),
  ...Array.from({ length: 31 }, (_, i): [number, number] => {
    const x = MEIA_LARGURA - i * 2;
    return [x, 1.8 + 0.5 * Math.sin(x * 0.7 + 1)];
  }),
];
const RUA = criarRetangulo(-MEIA_LARGURA, -MEIA_RUA, MEIA_LARGURA, MEIA_RUA);

interface SituacaoDoChao {
  /** De trilha de terra a rua. */
  ruaAberta: number;
  /** Quanto do contorno de cada lote já foi desenhado. */
  divisas: number;
  /** Quanto cada lote já está regular, na ordem de `LOTES`. */
  regular: (indice: number) => number;
  lotes?: Poligono[];
}

export function desenharChao(
  maquete: Maquete,
  { ruaAberta, divisas, regular, lotes = LOTES }: SituacaoDoChao
) {
  maquete.pintarChao(TRILHA, CORES.terraBatida, 1 - ruaAberta);
  maquete.pintarChao(RUA, CORES.rua, ruaAberta);
  lotes.forEach((lote, i) => {
    maquete.pintarChao(lote, CORES.regular, regular(i));
    maquete.tracar(
      maquete.noChao(fechar(lote)),
      divisas,
      CORES.cobalto,
      maquete.espessuraDoFio() * 1.5
    );
  });
}

/** Chegada da matrícula de cada lote, da esquerda para a direita nas duas fileiras. */
export function calcularChegadaDaFicha(
  tempo: number,
  inicio: number,
  indice: number
) {
  const comeco = inicio + (indice % 4) * 0.22;
  return trecho(tempo, comeco, comeco + 0.7, chegada);
}
