import type { Poligono, Ponto } from "@/lib/casos-imovel/geometria";
import { DIRECAO_LUZ, type Maquete, type RGB } from "@/lib/casos-imovel/maquete";
import { limitar, misturar } from "@/lib/cena-terreno/matematica";
import { calcularProximidade } from "../volumes";

export const MEIA_LARGURA = 20;
export const MEIA_PROFUNDIDADE = 14;
/** Nos fundos claros a sombra precisa ser mais leve que nos cabeçalhos. */
export const SOMBRA_CLARA = "rgba(29,39,122,.24)";
const FUNDO_DO_BLOCO = -2.2;
const PASSO = 2;

type Altura = (x: number, y: number) => number;

export interface Tons {
  escuro: RGB;
  claro: RGB;
}

export const TONS_DO_TERRENO: Tons = {
  escuro: [176, 184, 216],
  claro: [253, 253, 250],
};

const celulas: Ponto[] = [];
for (let x = -MEIA_LARGURA; x < MEIA_LARGURA; x += PASSO) {
  for (let y = -MEIA_PROFUNDIDADE; y < MEIA_PROFUNDIDADE; y += PASSO) {
    celulas.push([x, y]);
  }
}

interface OpcoesSuperficie {
  altura: Altura;
  /** Uma cor só ou uma para cada ponto do terreno. */
  tons?: Tons | ((x: number, y: number) => Tons);
  /** Deixa de fora as partes do terreno que não interessam. */
  incluir?: (x: number, y: number) => boolean;
}

/** Superfície do terreno em malha, iluminada conforme a inclinação de cada pedaço. */
export function desenharSuperficie(maquete: Maquete, opcoes: OpcoesSuperficie) {
  const { altura, tons = TONS_DO_TERRENO, incluir = () => true } = opcoes;
  const { projetar } = maquete;
  const fio = Math.max(0.5, maquete.camera.escala * 0.05);

  [...celulas]
    .sort(
      (a, b) =>
        calcularProximidade(maquete, a) - calcularProximidade(maquete, b)
    )
    .forEach(([x, y]) => {
      const meioX = x + PASSO / 2;
      const meioY = y + PASSO / 2;
      if (!incluir(meioX, meioY)) return;
      const subidaX = (altura(x + PASSO, meioY) - altura(x, meioY)) / PASSO;
      const subidaY = (altura(meioX, y + PASSO) - altura(meioX, y)) / PASSO;
      const luz =
        (-subidaX * DIRECAO_LUZ[0] - subidaY * DIRECAO_LUZ[1] + DIRECAO_LUZ[2]) /
        Math.hypot(subidaX, subidaY, 1);
      const brilho = limitar((luz - 0.35) / 0.55);
      const { escuro, claro } =
        typeof tons === "function" ? tons(meioX, meioY) : tons;
      const canais = escuro.map((canal, i) =>
        Math.round(misturar(canal, claro[i], brilho))
      );
      const face = [
        [x, y],
        [x + PASSO, y],
        [x + PASSO, y + PASSO],
        [x, y + PASSO],
      ].map(([cantoX, cantoY]) =>
        projetar(cantoX, cantoY, altura(cantoX, cantoY))
      );
      maquete.pintarForma(face, `rgb(${canais.join(",")})`);
      maquete.contornar([...face, face[0]], "rgba(29,39,122,.16)", fio);
    });
}

/** As duas laterais visíveis, entre duas alturas. Parte do princípio de que a câmera olha da frente e da esquerda. */
export function desenharLaterais(
  maquete: Maquete,
  de: Altura,
  ate: Altura,
  cores: [string, string]
) {
  const { projetar, pintarForma } = maquete;
  const frente: Poligono = [];
  for (let x = -MEIA_LARGURA; x <= MEIA_LARGURA; x += PASSO) {
    frente.push([x, MEIA_PROFUNDIDADE]);
  }
  const esquerda: Poligono = [];
  for (let y = -MEIA_PROFUNDIDADE; y <= MEIA_PROFUNDIDADE; y += PASSO) {
    esquerda.push([-MEIA_LARGURA, y]);
  }
  [esquerda, frente].forEach((borda, i) =>
    pintarForma(
      [
        ...borda.map(([x, y]) => projetar(x, y, ate(x, y))),
        ...[...borda].reverse().map(([x, y]) => projetar(x, y, de(x, y))),
      ],
      cores[i]
    )
  );
}

export function desenharBlocoDeTerreno(maquete: Maquete, altura: Altura) {
  maquete.desenharSombraDaBase(MEIA_LARGURA, MEIA_PROFUNDIDADE, SOMBRA_CLARA);
  desenharSuperficie(maquete, { altura });
  desenharLaterais(maquete, () => FUNDO_DO_BLOCO, altura, [
    "#DDE1F1",
    "#CDD3EA",
  ]);
}
