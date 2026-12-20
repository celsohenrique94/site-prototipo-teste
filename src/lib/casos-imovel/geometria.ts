import { limitar, misturar } from "@/lib/cena-terreno/matematica";

export type Ponto = [number, number];
export type Poligono = Ponto[];

export interface Casa {
  x: number;
  y: number;
  largura: number;
  profundidade: number;
  giro: number;
  altura: number;
  cantos: Poligono;
}

export interface Arvore {
  x: number;
  y: number;
  raio: number;
}

export interface Muro {
  inicio: Ponto;
  fim: Ponto;
}

const entradaESaida = (valor: number) =>
  valor < 0.5 ? 4 * valor ** 3 : 1 - (-2 * valor + 2) ** 3 / 2;

export const chegada = (valor: number) => 1 - (1 - valor) ** 4;

/** Quanto do trecho entre dois instantes já passou, de 0 a 1. */
export const trecho = (
  tempo: number,
  inicio: number,
  fim: number,
  curva = entradaESaida
) => curva(limitar((tempo - inicio) / (fim - inicio)));

export const entre = (valor: number, minimo: number, maximo: number) =>
  Math.min(maximo, Math.max(minimo, valor));

export const misturarPontos = (a: Ponto, b: Ponto, proporcao: number): Ponto => [
  misturar(a[0], b[0], proporcao),
  misturar(a[1], b[1], proporcao),
];

export const fechar = (pontos: Poligono): Poligono => [...pontos, pontos[0]];

/** Sorteio com semente fixa: a maquete precisa sair igual em toda visita. */
export function criarSorteio(semente: number): () => number {
  let estado = semente;
  return () => {
    estado = (estado + 0x6d2b79f5) | 0;
    let t = Math.imul(estado ^ (estado >>> 15), 1 | estado);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function calcularArea(poligono: Poligono): number {
  const soma = poligono.reduce((total, [x, y], i) => {
    const [proximoX, proximoY] = poligono[(i + 1) % poligono.length];
    return total + x * proximoY - proximoX * y;
  }, 0);
  return Math.abs(soma) / 2;
}

export function calcularCentro(poligono: Poligono): Ponto {
  let area = 0;
  let x = 0;
  let y = 0;
  poligono.forEach(([x1, y1], i) => {
    const [x2, y2] = poligono[(i + 1) % poligono.length];
    const cruzado = x1 * y2 - x2 * y1;
    area += cruzado;
    x += (x1 + x2) * cruzado;
    y += (y1 + y2) * cruzado;
  });
  return [x / (3 * area), y / (3 * area)];
}

/** Menor contorno que envolve todos os pontos. */
export function calcularContorno(pontos: Poligono): Poligono {
  const ordenados = [...pontos].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const viraPara = (o: Ponto, a: Ponto, b: Ponto) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const percorrer = (lista: Poligono) => {
    const metade: Poligono = [];
    for (const ponto of lista) {
      while (
        metade.length > 1 &&
        viraPara(metade[metade.length - 2], metade[metade.length - 1], ponto) <= 0
      ) {
        metade.pop();
      }
      metade.push(ponto);
    }
    metade.pop();
    return metade;
  };
  return [...percorrer(ordenados), ...percorrer([...ordenados].reverse())];
}

export function criarCasa(medidas: Omit<Casa, "cantos">): Casa {
  const { x, y, largura, profundidade, giro } = medidas;
  const cosseno = Math.cos(giro);
  const seno = Math.sin(giro);
  const cantos = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([ladoX, ladoY]): Ponto => {
    const a = (ladoX * largura) / 2;
    const b = (ladoY * profundidade) / 2;
    return [x + a * cosseno - b * seno, y + a * seno + b * cosseno];
  });
  return { ...medidas, cantos };
}

/** Divide o muro em pedaços curtos, para cada um ser pintado na ordem certa de profundidade. */
export function criarMuro(inicio: Ponto, fim: Ponto): Muro[] {
  const comprimento = Math.hypot(fim[0] - inicio[0], fim[1] - inicio[1]);
  const pedacos = Math.max(1, Math.round(comprimento / 2));
  return Array.from({ length: pedacos }, (_, i) => ({
    inicio: misturarPontos(inicio, fim, i / pedacos),
    fim: misturarPontos(inicio, fim, (i + 1) / pedacos),
  }));
}

interface OpcoesPlantio {
  sorte: () => number;
  quantidade: number;
  meiaLargura: number;
  meiaProfundidade: number;
  casas: Casa[];
  ocupado: (x: number, y: number) => boolean;
}

export function plantarArvores(opcoes: OpcoesPlantio): Arvore[] {
  const { sorte, quantidade, meiaLargura, meiaProfundidade, casas, ocupado } =
    opcoes;
  const arvores: Arvore[] = [];
  for (let i = 0; i < 900 && arvores.length < quantidade; i++) {
    const x = (sorte() * 2 - 1) * (meiaLargura - 3);
    const y = (sorte() * 2 - 1) * (meiaProfundidade - 3);
    const raio = 1.1 + sorte() * 1.3;
    const livre =
      !ocupado(x, y) &&
      casas.every(
        (casa) =>
          Math.hypot(casa.x - x, casa.y - y) >=
          Math.max(casa.largura, casa.profundidade) * 0.62 + raio
      ) &&
      arvores.every(
        (outra) =>
          Math.hypot(outra.x - x, outra.y - y) >= outra.raio + raio + 0.4
      );
    if (livre) arvores.push({ x, y, raio });
  }
  return arvores;
}

export const formatarNumero = (valor: number) =>
  valor.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
