import { trecho, type Poligono } from "@/lib/casos-imovel/geometria";
import { CORES } from "@/lib/casos-imovel/maquete";
import { misturar } from "@/lib/cena-terreno/matematica";
import type { CenaCabecalho } from "../../cena";
import { calcularEspessuraDaMedicao } from "../../volumes";
import {
  MEIA_LARGURA,
  MEIA_PROFUNDIDADE,
  desenharBlocoDeTerreno,
  desenharLaterais,
  desenharSuperficie,
} from "../relevo";

/** Altura do platô: o que está acima é cortado, o que está abaixo é aterrado. */
const PLATO = 2.6;

const calcularTerreno = (x: number, y: number) =>
  PLATO -
  2.9 * Math.sin((x / MEIA_LARGURA) * Math.PI * 0.5) +
  0.5 * Math.cos(y / 5) * Math.sin((x / MEIA_LARGURA) * Math.PI);

const acimaDoPlato = (x: number) => x < 0;

const CONTORNO_DO_PLATO: Poligono = [
  [-MEIA_LARGURA, -MEIA_PROFUNDIDADE],
  [-MEIA_LARGURA, MEIA_PROFUNDIDADE],
  [MEIA_LARGURA, MEIA_PROFUNDIDADE],
];

/** A terra que sobra acima do platô é separada, e a que falta abaixo dele é preenchida. */
export const volumesDeTerra: CenaCabecalho = {
  duracao: 5.4,
  calcularVista: (tempo) => ({
    giro: -0.4,
    inclinacao: 0.58,
    largura: 60,
    foco: [0, 0],
    descida: misturar(1.8, 3, trecho(tempo, 2, 3.4)),
  }),
  desenhar(maquete, tempo) {
    const { noChao } = maquete;
    const levantado = trecho(tempo, 2, 3.4);
    const preenchido = trecho(tempo, 3.2, 4.6);
    const espessura = calcularEspessuraDaMedicao(maquete);

    const escavado = (x: number, y: number) =>
      acimaDoPlato(x) && levantado
        ? Math.min(PLATO, calcularTerreno(x, y))
        : calcularTerreno(x, y);
    desenharBlocoDeTerreno(maquete, escavado);

    if (preenchido) {
      const aterro = (x: number, y: number) =>
        x < 0
          ? PLATO
          : misturar(calcularTerreno(x, y), PLATO, preenchido);
      const terreno = (x: number, y: number) =>
        x < 0 ? PLATO : calcularTerreno(x, y);
      maquete.comOpacidade(0.92, () => {
        desenharSuperficie(maquete, {
          altura: aterro,
          tons: { escuro: [120, 136, 214], claro: [203, 212, 249] },
          incluir: (x) => x > 0,
        });
        desenharLaterais(maquete, terreno, aterro, ["#9AA8EC", "#8B9CF0"]);
      });
    }

    maquete.tracar(
      noChao(CONTORNO_DO_PLATO, PLATO),
      trecho(tempo, 0.7, 1.9),
      CORES.campo,
      espessura
    );

    if (levantado) {
      const corte = (x: number, y: number) =>
        Math.max(PLATO, calcularTerreno(x, y)) + 5 * levantado;
      const fundo = () => PLATO + 5 * levantado;
      desenharSuperficie(maquete, {
        altura: corte,
        tons: { escuro: [29, 39, 122], claro: [104, 118, 206] },
        incluir: acimaDoPlato,
      });
      desenharLaterais(
        maquete,
        fundo,
        (x, y) => (x <= 0 ? corte(x, y) : fundo()),
        ["#2B389E", CORES.cobalto]
      );
    }

    const [corteX, corteY] = maquete.projetar(-10, -14, PLATO + 9.6);
    const [aterroX, aterroY] = maquete.projetar(12, -14, PLATO + 1.6);
    maquete.escreverMedida(
      "Corte",
      [corteX, corteY],
      trecho(tempo, 3, 3.5)
    );
    maquete.escreverMedida(
      "Aterro",
      [aterroX, aterroY],
      trecho(tempo, 4.2, 4.7)
    );
  },
};
