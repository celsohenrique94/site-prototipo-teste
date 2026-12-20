import {
  chegada,
  formatarNumero,
  trecho,
  type Ponto,
} from "@/lib/casos-imovel/geometria";
import { CORES } from "@/lib/casos-imovel/maquete";
import { misturar } from "@/lib/cena-terreno/matematica";
import type { CenaCabecalho } from "../../cena";
import { calcularEspessuraDaMedicao } from "../../volumes";
import { MEIA_LARGURA, desenharBlocoDeTerreno } from "../relevo";

const COTA_MEDIA = 1.6;
const morro = (
  x: number,
  y: number,
  [centroX, centroY]: Ponto,
  altura: number,
  largura: number
) =>
  altura * Math.exp(-((x - centroX) ** 2 + (y - centroY) ** 2) / largura);

const calcularAltura = (x: number, y: number) =>
  COTA_MEDIA +
  morro(x, y, [-8, -5], 4.4, 85) +
  morro(x, y, [12, -8], 2.6, 60) -
  morro(x, y, [5, 7], 1.9, 60);

const PONTOS = [-16, -8, 0, 8, 16].flatMap((x) =>
  [-11, -4, 4, 11].map((y): Ponto => [x, y])
);
const alturas = PONTOS.map((ponto) => calcularAltura(...ponto));
const PONTO_ALTO = PONTOS[alturas.indexOf(Math.max(...alturas))];
const PONTO_BAIXO = PONTOS[alturas.indexOf(Math.min(...alturas))];
const COTA_ALTA = Math.max(...alturas);
const COTA_BAIXA = Math.min(...alturas);
/** Alturas contadas a partir do ponto mais baixo. */
const COTAS: { ponto: Ponto; texto: string }[] = [
  { ponto: PONTO_BAIXO, texto: `${formatarNumero(0)} m` },
  {
    ponto: PONTO_ALTO,
    texto: `+${formatarNumero(COTA_ALTA - COTA_BAIXA)} m`,
  },
];

const ALTURA_DA_HASTE = 1.5;
/** As hastes com texto são mais altas, para ele não cobrir os pontos vizinhos. */
const ALTURA_DA_HASTE_COM_COTA = 6;

/** Instante em que a medição passa por cada distância da esquerda. */
const instanteDe = (x: number) => 0.4 + ((x + MEIA_LARGURA) / 40) * 2.4;

/** Cada ponto medido tem uma altura, e juntos eles revelam o relevo. */
export const planialtimetrico: CenaCabecalho = {
  duracao: 4.8,
  calcularVista: () => ({
    giro: -0.4,
    inclinacao: 0.62,
    largura: 60,
    foco: [0, 0],
    descida: 1.6,
  }),
  desenhar(maquete, tempo) {
    const { ctx, camera, projetar, contornar } = maquete;
    const espessura = calcularEspessuraDaMedicao(maquete);
    const alturaAtual = (x: number, y: number) =>
      COTA_MEDIA +
      (calcularAltura(x, y) - COTA_MEDIA) *
        trecho(tempo, instanteDe(x), instanteDe(x) + 0.9);

    desenharBlocoDeTerreno(maquete, alturaAtual);

    for (const [x, y] of PONTOS) {
      const chegou = trecho(
        tempo,
        instanteDe(x),
        instanteDe(x) + 0.5,
        chegada
      );
      if (!chegou) continue;
      const pe = alturaAtual(x, y);
      const possuiCota = COTAS.some(
        ({ ponto }) => ponto[0] === x && ponto[1] === y
      );
      const haste = possuiCota
        ? misturar(
            ALTURA_DA_HASTE,
            ALTURA_DA_HASTE_COM_COTA,
            trecho(tempo, 3.3, 3.9)
          )
        : ALTURA_DA_HASTE;
      const topo = projetar(x, y, pe + haste * chegou);
      contornar([projetar(x, y, pe), topo], CORES.campo, espessura * 0.8);
      ctx.beginPath();
      ctx.arc(...topo, Math.max(2.4, camera.escala * 0.3), 0, Math.PI * 2);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
      ctx.stroke();
    }
    for (const { ponto, texto } of COTAS) {
      const [x, y] = projetar(
        ...ponto,
        calcularAltura(...ponto) + ALTURA_DA_HASTE_COM_COTA
      );
      const acima = Math.max(13, camera.escala * 1.6);
      maquete.escreverMedida(texto, [x, y - acima], trecho(tempo, 3.6, 4.2));
    }
  },
};
