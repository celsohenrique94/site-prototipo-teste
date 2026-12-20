import {
  fechar,
  formatarNumero,
  misturarPontos,
  trecho,
} from "@/lib/casos-imovel/geometria";
import { CORES, type Maquete } from "@/lib/casos-imovel/maquete";
import { misturar } from "@/lib/cena-terreno/matematica";
import type { CenaCabecalho } from "../cena";
import {
  LOTE,
  arvores,
  casas,
  desenharMedicaoDoLote,
  desenharQuadra,
  desenharVizinhanca,
} from "../quadra";
import { criarRetangulo, desenharVolume } from "../volumes";

const FAIXA_DA_RUA = 17.4;
const LADO_DO_CARRO = FAIXA_DA_RUA + 1.06;
const [FUNDO_ESQUERDO, , FRENTE_DIREITA, FRENTE_ESQUERDA] = LOTE;

const frear = (valor: number) => 1 - (1 - valor) ** 2.6;

function desenharCaminhonete(maquete: Maquete, x: number) {
  const { ctx, camera, projetar, pintarForma } = maquete;
  const y = FAIXA_DA_RUA;
  const naLateral = (x0: number, x1: number, z0: number, z1: number) => [
    projetar(x0, LADO_DO_CARRO, z0),
    projetar(x1, LADO_DO_CARRO, z0),
    projetar(x1, LADO_DO_CARRO, z1),
    projetar(x0, LADO_DO_CARRO, z1),
  ];

  maquete.pintarChao(
    criarRetangulo(x - 1.8, y - 1.7, x + 3.8, y + 0.6),
    "rgba(29,39,122,.16)"
  );
  desenharVolume(
    maquete,
    [criarRetangulo(x - 2.7, y - 1.05, x + 2.7, y + 1.05)],
    { base: 0.45, altura: 0.9, corTopo: "#FFFFFF" }
  );
  desenharVolume(
    maquete,
    [criarRetangulo(x - 0.9, y - 0.95, x + 1.5, y + 0.95)],
    { base: 1.35, altura: 0.9, corTopo: "#FFFFFF" }
  );
  pintarForma(naLateral(x - 0.6, x + 1.2, 1.45, 2.1), "rgba(29,39,122,.45)");
  pintarForma(naLateral(x - 2.5, x - 1, 0.8, 1.1), CORES.cobalto);
  ctx.fillStyle = "#2B3148";
  for (const eixo of [-1.7, 1.7]) {
    ctx.beginPath();
    ctx.arc(
      ...projetar(x + eixo, LADO_DO_CARRO, 0.5),
      camera.escala * 0.5,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
}

/** A equipe chega ao terreno e crava os primeiros marcos. */
export const contato: CenaCabecalho = {
  duracao: 5.6,
  calcularVista(tempo, compacta) {
    const aproximacao = trecho(tempo, 0.2, 4.4);
    return {
      giro: -0.42,
      inclinacao: misturar(0.7, 0.78, trecho(tempo, 0, 4)),
      largura: misturar(compacta ? 70 : 92, compacta ? 62 : 78, aproximacao),
      foco: [0, 4],
      descida: compacta ? 4.6 : 0,
    };
  },
  desenhar(maquete, tempo) {
    const { ctx, noChao, projetar } = maquete;

    desenharQuadra(maquete);
    maquete.comOpacidade(0.9 * (1 - trecho(tempo, 3, 4.6)), () => {
      ctx.setLineDash([6, 6]);
      maquete.contornar(noChao(fechar(LOTE)), "#9AA0B5", 1.6);
    });
    maquete.desenharSombras({ casas, arvores });

    const posicao = misturar(-58, -3, trecho(tempo, 0, 2.5, frear));
    desenharVizinhanca(maquete, [0, FAIXA_DA_RUA], () =>
      desenharCaminhonete(maquete, posicao)
    );

    desenharMedicaoDoLote(maquete, tempo, 2.6);
    for (const canto of [FUNDO_ESQUERDO, FRENTE_DIREITA]) {
      const comprimento = Math.hypot(
        canto[0] - FRENTE_ESQUERDA[0],
        canto[1] - FRENTE_ESQUERDA[1]
      );
      maquete.escreverMedida(
        `${formatarNumero(comprimento)} m`,
        projetar(...misturarPontos(canto, FRENTE_ESQUERDA, 0.5), 1.6),
        trecho(tempo, 4.7, 5.3)
      );
    }
  },
};
