import {
  formatarNumero,
  trecho,
  type Poligono,
  type Ponto,
} from "@/lib/casos-imovel/geometria";
import { CORES, type Maquete, type RGB } from "@/lib/casos-imovel/maquete";
import { limitar, misturar } from "@/lib/cena-terreno/matematica";
import type { CenaCabecalho } from "../../cena";
import {
  calcularEspessuraDaMedicao,
  criarRetangulo,
  desenharVolume,
} from "../../volumes";
import { criarVista, linear } from "../pecas";
import {
  MEIA_LARGURA,
  MEIA_PROFUNDIDADE,
  SOMBRA_CLARA,
  desenharLaterais,
  desenharSuperficie,
  type Tons,
} from "../relevo";

const BASE_DO_BLOCO = -9;
const ROTA = 1;

const eixoDoCanal = (x: number) => 1 + 2.4 * Math.sin(x / 7);
const calcularFundo = (x: number, y: number) =>
  -1.3 -
  5.8 *
    Math.exp(-(((y - eixoDoCanal(x)) / 5.6) ** 2)) *
    (0.78 + 0.22 * Math.cos(x / 8));

const RASO: Tons = { escuro: [178, 189, 235], claro: [236, 239, 253] };
const FUNDO: Tons = { escuro: [29, 39, 122], claro: [88, 103, 200] };

/** Quanto mais fundo, mais escuro. */
function calcularTons(x: number, y: number): Tons {
  const proporcao = limitar((-calcularFundo(x, y) - 1.6) / 5);
  const entre = (de: RGB, ate: RGB): RGB => [
    misturar(de[0], ate[0], proporcao),
    misturar(de[1], ate[1], proporcao),
    misturar(de[2], ate[2], proporcao),
  ];
  return {
    escuro: entre(RASO.escuro, FUNDO.escuro),
    claro: entre(RASO.claro, FUNDO.claro),
  };
}

/** Um ponto no fundo do canal e outro no raso. */
const SONDAGENS: Ponto[] = [
  [-9, eixoDoCanal(-9)],
  [11, 11],
];

function desenharBarco(maquete: Maquete, x: number) {
  const casco: Poligono = [
    [x - 2.8, ROTA - 1.2],
    [x + 1.2, ROTA - 1.2],
    [x + 3.2, ROTA],
    [x + 1.2, ROTA + 1.2],
    [x - 2.8, ROTA + 1.2],
  ];
  desenharVolume(maquete, [casco], { base: 0, altura: 1.1, corTopo: "#FFFFFF" });
  desenharVolume(
    maquete,
    [criarRetangulo(x - 1.8, ROTA - 0.7, x + 0.4, ROTA + 0.7)],
    { base: 1.1, altura: 1.2, corTopo: "#FFFFFF" }
  );
}

/** O barco atravessa a represa e o fundo aparece com a profundidade de cada ponto. */
export const batimetria: CenaCabecalho = {
  duracao: 5.4,
  calcularVista: criarVista({ largura: 58, inclinacao: 0.64, descida: -1.6 }),
  desenhar(maquete, tempo) {
    const { projetar, pintarChao } = maquete;
    const frente = misturar(
      -MEIA_LARGURA,
      MEIA_LARGURA,
      trecho(tempo, 0.4, 3.9, linear)
    );
    const espessura = calcularEspessuraDaMedicao(maquete);

    maquete.desenharSombraDaBase(MEIA_LARGURA, MEIA_PROFUNDIDADE, SOMBRA_CLARA);
    desenharSuperficie(maquete, { altura: calcularFundo, tons: calcularTons });
    desenharLaterais(maquete, () => BASE_DO_BLOCO, calcularFundo, [
      "#DDE1F1",
      "#CDD3EA",
    ]);

    const feixe = trecho(tempo, 0.2, 0.5) * (1 - trecho(tempo, 3.7, 4));
    const leito = Array.from({ length: 13 }, (_, i): Ponto => {
      const y = -12 + i * 2;
      return projetar(frente, y, calcularFundo(frente, y));
    });
    maquete.comOpacidade(feixe, () => {
      maquete.pintarForma(
        [projetar(frente, ROTA, 0), ...leito],
        "rgba(255,107,26,.3)"
      );
      maquete.contornar(leito, CORES.campo, espessura);
    });

    const agua = (x0: number, x1: number, cor: string) =>
      x1 - x0 > 0.01 &&
      pintarChao(
        criarRetangulo(x0, -MEIA_PROFUNDIDADE, x1, MEIA_PROFUNDIDADE),
        cor
      );
    agua(-MEIA_LARGURA, frente, "rgba(174,187,242,.2)");
    agua(frente, MEIA_LARGURA, "#B7C3F5");
    desenharLaterais(maquete, calcularFundo, () => 0, [
      "rgba(139,156,240,.42)",
      "rgba(125,142,232,.5)",
    ]);

    maquete.comOpacidade(1 - trecho(tempo, 4.1, 4.6), () =>
      desenharBarco(maquete, Math.min(frente, MEIA_LARGURA - 3))
    );

    SONDAGENS.forEach(([x, y], i) => {
      const medida = trecho(tempo, 4.2 + i * 0.3, 4.8 + i * 0.3);
      const fundo = calcularFundo(x, y);
      maquete.tracar(
        [projetar(x, y, 1.6), projetar(x, y, fundo)],
        medida,
        CORES.campo,
        espessura
      );
      const [telaX, telaY] = projetar(x, y, 1.6);
      maquete.escreverMedida(
        `${formatarNumero(-fundo)} m`,
        [telaX, telaY - 9],
        medida
      );
    });
  },
};
