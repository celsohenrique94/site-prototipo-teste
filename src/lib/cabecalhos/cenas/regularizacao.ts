import {
  chegada,
  criarCasa,
  fechar,
  trecho,
  type Poligono,
} from "@/lib/casos-imovel/geometria";
import { CORES } from "@/lib/casos-imovel/maquete";
import { misturar } from "@/lib/cena-terreno/matematica";
import type { CenaCabecalho } from "../cena";
import {
  LOTE,
  LOTES_VIZINHOS,
  arvores,
  casas,
  desenharMedicaoDoLote,
  desenharQuadra,
  desenharVizinhanca,
} from "../quadra";
import { calcularEspessuraDaMedicao } from "../volumes";

const casa = criarCasa({
  x: -3.4,
  y: 0.4,
  largura: 11,
  profundidade: 12,
  giro: 0,
  altura: 3.4,
});
const ampliacao = criarCasa({
  x: 5.3,
  y: 2.6,
  largura: 6.4,
  profundidade: 7.6,
  giro: 0,
  altura: 2.6,
});
const CONTORNO_DA_CASA: Poligono = [
  casa.cantos[0],
  casa.cantos[1],
  [casa.cantos[1][0], ampliacao.cantos[0][1]],
  ampliacao.cantos[1],
  ampliacao.cantos[2],
  casa.cantos[2],
  casa.cantos[3],
];

/** Só um lote da quadra está irregular: depois de medido, a casa entra na matrícula. */
export const regularizacao: CenaCabecalho = {
  duracao: 6.8,
  calcularVista(tempo, compacta) {
    const aproximacao = trecho(tempo, 0.4, 4.4);
    return {
      giro: -0.42,
      inclinacao: misturar(0.72, 0.8, aproximacao),
      largura: misturar(compacta ? 74 : 94, compacta ? 66 : 80, aproximacao),
      foco: [0, 0],
      descida: compacta ? 7 : 5,
    };
  },
  desenhar(maquete, tempo) {
    const { ctx, camera, noChao } = maquete;
    const fio = maquete.espessuraDoFio();
    const regular = trecho(tempo, 5.2, 6.2);
    const opacidadeDaMedicao = 1 - trecho(tempo, 4.8, 5.6);

    desenharQuadra(maquete);
    for (const lote of LOTES_VIZINHOS) {
      maquete.pintarChao(lote, CORES.regular, 0.5);
    }
    maquete.pintarChao(LOTE, CORES.regular, regular);
    maquete.comOpacidade(1 - trecho(tempo, 2, 3.4), () => {
      ctx.setLineDash([6, 6]);
      maquete.contornar(noChao(fechar(LOTE)), "#9AA0B5", 1.6);
    });
    maquete.contornar(
      noChao(fechar(LOTE)),
      `rgba(29,39,122,${regular})`,
      fio * 1.4
    );
    maquete.desenharSombras({ casas: [...casas, casa, ampliacao], arvores });
    desenharVizinhanca(maquete, [0, 0], () =>
      maquete.desenharObjetos({ casas: [casa, ampliacao], arvores: [] })
    );

    desenharMedicaoDoLote(maquete, tempo, 1.2, opacidadeDaMedicao);
    maquete.comOpacidade(opacidadeDaMedicao, () =>
      maquete.tracar(
        noChao(fechar(CONTORNO_DA_CASA), 2.6),
        trecho(tempo, 2.8, 4),
        CORES.campo,
        calcularEspessuraDaMedicao(maquete)
      )
    );
    maquete.desenharFicha({
      lote: LOTE,
      posicao: [0, -2],
      base: 5,
      chegou: trecho(tempo, 0.3, 1.1, chegada),
      largura: Math.max(58, camera.escala * 9),
      construcao: {
        contorno: CONTORNO_DA_CASA,
        proporcao: trecho(tempo, 4.1, 5.2),
      },
    });
  },
};
