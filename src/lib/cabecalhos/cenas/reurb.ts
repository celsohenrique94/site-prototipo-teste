import { trecho } from "@/lib/casos-imovel/geometria";
import { cenaReurb } from "@/lib/casos-imovel/cenas/reurb";
import { misturar } from "@/lib/cena-terreno/matematica";
import type { CenaCabecalho } from "../cena";

const [INCLINACAO_INICIAL, INCLINACAO_MAXIMA] = cenaReurb.inclinacoes;

/** A mesma história do bairro contada na página inicial, com a câmera ajustada à faixa do cabeçalho. */
export const reurb: CenaCabecalho = {
  duracao: cenaReurb.fins[3],
  calcularVista(tempo, compacta) {
    const doAlto =
      (cenaReurb.calcularInclinacao(tempo) - INCLINACAO_INICIAL) /
      (INCLINACAO_MAXIMA - INCLINACAO_INICIAL);
    return {
      giro: cenaReurb.giro,
      inclinacao: misturar(INCLINACAO_INICIAL, 0.9, doAlto),
      largura: compacta ? 118 : 134,
      foco: [compacta ? 0 : 5, 0],
      descida: misturar(1, 3, trecho(tempo, 7, 8.4)),
    };
  },
  desenhar: cenaReurb.desenhar,
};
