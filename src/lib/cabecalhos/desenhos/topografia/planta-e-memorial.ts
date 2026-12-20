import {
  calcularCentro,
  chegada,
  fechar,
  formatarNumero,
  misturarPontos,
  trecho,
  type Poligono,
  type Ponto,
} from "@/lib/casos-imovel/geometria";
import { CORES, type Maquete } from "@/lib/casos-imovel/maquete";
import type { CenaCabecalho } from "../../cena";
import { criarRetangulo } from "../../volumes";
import { MEIA_LARGURA, MEIA_PROFUNDIDADE, SOMBRA_CLARA } from "../relevo";

const LOTE: Poligono = [
  [-17, 9],
  [-15.4, -9],
  [-5, -11],
  [0.6, -3.4],
  [-1.4, 7.6],
];
const DURACAO_DO_LADO = 0.65;

const lados = LOTE.map((inicio, i) => {
  const proximo = (i + 1) % LOTE.length;
  const fim = LOTE[proximo];
  return {
    inicio,
    fim,
    nome: `${i + 1} a ${proximo + 1}`,
    medida: `${formatarNumero(
      Math.hypot(fim[0] - inicio[0], fim[1] - inicio[1])
    )} m`,
  };
});
const instanteDoLado = (indice: number) => 0.8 + indice * DURACAO_DO_LADO;

function desenharVertice(maquete: Maquete, indice: number, opacidade: number) {
  const { ctx, camera, projetar } = maquete;
  const centro = calcularCentro(LOTE);
  const fora: Ponto = misturarPontos(centro, LOTE[indice], 1.22);
  maquete.comOpacidade(opacidade, () => {
    ctx.beginPath();
    ctx.arc(
      ...projetar(...LOTE[indice]),
      Math.max(3, camera.escala * 0.42),
      0,
      Math.PI * 2
    );
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.strokeStyle = CORES.campo;
    ctx.lineWidth = Math.max(1.8, camera.escala * 0.2);
    ctx.stroke();
  });
  maquete.escreverMedida(String(indice + 1), projetar(...fora), opacidade);
}

function desenharMemorial(maquete: Maquete, tempo: number) {
  const { camera, projetar, escrever } = maquete;
  const surgiu = trecho(tempo, 0.2, 0.9, chegada);
  const largura = Math.max(110, camera.escala * 15.5);
  const altura = largura * 1.24;
  const [centroX, centroY] = projetar(14, 0, 4 + 2 * surgiu);
  const x = centroX - largura / 2;
  const y = centroY - altura / 2;
  const margem = largura * 0.11;
  const corpo = largura * 0.088;

  maquete.comOpacidade(surgiu, () => {
    maquete.comSombra(16, 7, "rgba(11,13,60,.28)", () =>
      maquete.pintarFolha(x, y, largura, altura)
    );
    escrever(
      "Memorial",
      x + margem,
      y + margem + corpo,
      corpo * 1.12,
      CORES.tinta
    );
    lados.forEach(({ nome, medida }, i) => {
      const linha = y + altura * 0.33 + i * altura * 0.125;
      maquete.comOpacidade(
        trecho(tempo, instanteDoLado(i) + 0.35, instanteDoLado(i) + 0.75),
        () => {
          escrever(nome, x + margem, linha, corpo, CORES.apoio, 500);
          escrever(
            medida,
            x + largura - margem,
            linha,
            corpo,
            CORES.cobalto,
            700,
            "right"
          );
          maquete.ctx.fillStyle = "#DDE1EE";
          maquete.ctx.fillRect(
            x + margem,
            linha + altura * 0.032,
            largura - margem * 2,
            1
          );
        }
      );
    });
  });
}

/** Cada lado percorrido na planta vira uma linha do memorial. */
export const plantaEMemorial: CenaCabecalho = {
  duracao: 5,
  calcularVista: () => ({
    giro: -0.3,
    inclinacao: 0.86,
    largura: 60,
    foco: [0, 0],
    descida: 0.8,
  }),
  desenhar(maquete, tempo) {
    const { noChao } = maquete;
    const fio = maquete.espessuraDoFio();
    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE, SOMBRA_CLARA);
    maquete.pintarChao(
      criarRetangulo(
        -MEIA_LARGURA,
        -MEIA_PROFUNDIDADE,
        MEIA_LARGURA,
        MEIA_PROFUNDIDADE
      ),
      "#FFFFFF"
    );
    maquete.pintarChao(LOTE, CORES.regular, trecho(tempo, 4.1, 4.8));
    maquete.contornar(noChao(fechar(LOTE)), "#C9CEE2", fio);
    lados.forEach(({ inicio, fim }, i) =>
      maquete.tracar(
        noChao([inicio, fim]),
        trecho(tempo, instanteDoLado(i), instanteDoLado(i) + DURACAO_DO_LADO),
        CORES.cobalto,
        fio * 2.2
      )
    );
    LOTE.forEach((_, i) =>
      desenharVertice(
        maquete,
        i,
        trecho(tempo, instanteDoLado(i) - 0.2, instanteDoLado(i) + 0.2)
      )
    );
    desenharMemorial(maquete, tempo);
  },
};
