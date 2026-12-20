import {
  calcularCentro,
  chegada,
  trecho,
  type Poligono,
} from "@/lib/casos-imovel/geometria";
import { CORES } from "@/lib/casos-imovel/maquete";
import type { CenaCabecalho } from "../../cena";
import {
  criarVista,
  desenharFolhaPresa,
  desenharLinhasDeTexto,
  desenharSelo,
} from "../pecas";
import { SOMBRA_CLARA } from "../relevo";
import {
  ARVORES,
  CASAS,
  LOTES,
  MEIA_LARGURA,
  MEIA_PROFUNDIDADE,
  calcularChegadaDaFicha,
  desenharChao,
} from "./nucleo";

/** Cada morador entra com a sua parte: um caminho por lote até o meio da rua. */
const CAMINHOS = LOTES.map((lote): Poligono => {
  const [x, y] = calcularCentro(lote);
  return [
    [x, Math.sign(y) * 5.4],
    [x, 0],
    [0, 0],
  ];
});

/** Interesse específico: os próprios interessados se juntam para pagar o processo. */
export const reurbE: CenaCabecalho = {
  duracao: 5.4,
  calcularVista: criarVista({ largura: 76, inclinacao: 0.74, descida: 2.8 }),
  desenhar(maquete, tempo) {
    const fio = maquete.espessuraDoFio();
    const aprovado = trecho(tempo, 1.9, 2.4, chegada);

    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE, SOMBRA_CLARA);
    desenharChao(maquete, {
      ruaAberta: trecho(tempo, 2, 3),
      divisas: trecho(tempo, 2, 3.2),
      regular: (i) => {
        const inicio = 2.7 + (i % 4) * 0.3;
        return trecho(tempo, inicio, inicio + 0.6);
      },
    });
    CAMINHOS.forEach((caminho, i) => {
      const inicio = 0.3 + (i % 4) * 0.12;
      maquete.tracar(
        maquete.noChao(caminho),
        trecho(tempo, inicio, inicio + 1.3),
        CORES.cobalto,
        fio * 2.6
      );
    });
    maquete.desenharSombras({ casas: CASAS, arvores: ARVORES });
    maquete.desenharObjetos({ casas: CASAS, arvores: ARVORES });

    maquete.comOpacidade(1 - trecho(tempo, 3, 3.6), () =>
      desenharFolhaPresa(
        maquete,
        {
          ponto: [0, 0],
          nivel: 6,
          surgiu: trecho(tempo, 1.2, 1.8, chegada),
          largura: 9,
          larguraMinima: 44,
        },
        (folha) => {
          desenharLinhasDeTexto(maquete, folha, [0.18, 0.3, 0.42]);
          desenharSelo(
            maquete,
            [folha.x + folha.largura / 2, folha.y + folha.altura * 0.71],
            folha.largura * 0.2,
            aprovado
          );
        }
      )
    );
    LOTES.forEach((lote, i) =>
      maquete.desenharFicha({
        lote,
        chegou: calcularChegadaDaFicha(tempo, 3.5, i),
      })
    );
  },
};
