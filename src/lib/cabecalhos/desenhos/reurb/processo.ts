import {
  chegada,
  fechar,
  trecho,
  type Poligono,
} from "@/lib/casos-imovel/geometria";
import { CORES } from "@/lib/casos-imovel/maquete";
import type { CenaCabecalho } from "../../cena";
import { calcularEspessuraDaMedicao } from "../../volumes";
import {
  criarVista,
  desenharFolhaPresa,
  desenharSelo,
  escreverNaFolha,
} from "../pecas";
import {
  ARVORES,
  CASAS,
  LOTES,
  MEIA_LARGURA,
  MEIA_PROFUNDIDADE,
  calcularChegadaDaFicha,
  desenharChao,
} from "./nucleo";

/** Terrenos antigos, com matrícula, sobre os quais o núcleo foi ocupado. */
const MATRICULAS_ATINGIDAS: Poligono[] = [
  [
    [-29, -17],
    [7, -17],
    [4, 17],
    [-29, 17],
  ],
  [
    [7, -17],
    [29, -17],
    [29, 17],
    [4, 17],
  ],
];

const FINS = [1.8, 4, 6, 7.8, 10];

/** Diagnóstico, levantamento, projeto, aprovação e registro, no mesmo bairro. */
export const processoReurb: CenaCabecalho = {
  duracao: FINS[FINS.length - 1],
  fins: FINS,
  calcularVista: criarVista({ largura: 76, inclinacao: 0.74, descida: 3 }),
  desenhar(maquete, tempo) {
    const { ctx, noChao } = maquete;
    const fio = maquete.espessuraDoFio();
    const [diagnostico, levantamento, projeto, aprovacao] = FINS;
    const espessura = calcularEspessuraDaMedicao(maquete);

    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE);
    desenharChao(maquete, {
      ruaAberta: trecho(tempo, levantamento + 0.1, levantamento + 1.1),
      divisas: trecho(tempo, levantamento + 0.3, projeto - 0.3),
      regular: (i) => {
        const inicio = aprovacao + 0.2 + (i % 4) * 0.22;
        return trecho(tempo, inicio, inicio + 0.6);
      },
    });

    maquete.comOpacidade(
      1 - trecho(tempo, levantamento, levantamento + 0.8),
      () => {
        MATRICULAS_ATINGIDAS.forEach((terreno, i) => {
          const surgiu = trecho(tempo, 0.3 + i * 0.5, 1 + i * 0.5);
          maquete.pintarChao(terreno, "rgba(29,39,122,.08)", surgiu);
          maquete.comOpacidade(surgiu, () => {
            ctx.save();
            ctx.setLineDash([fio * 4, fio * 3]);
            maquete.contornar(noChao(fechar(terreno)), "#5C6BC4", fio * 1.8);
            ctx.restore();
          });
        });
      }
    );

    maquete.desenharSombras({ casas: CASAS, arvores: ARVORES });
    maquete.desenharObjetos({ casas: CASAS, arvores: ARVORES });

    maquete.comOpacidade(
      1 - trecho(tempo, levantamento + 0.2, levantamento + 1),
      () => {
        CASAS.forEach(({ cantos, altura }, i) => {
          const inicio = diagnostico + 0.1 + (i % 4) * 0.35;
          maquete.tracar(
            noChao(fechar(cantos), altura),
            trecho(tempo, inicio, inicio + 0.9),
            CORES.campo,
            espessura
          );
        });
        LOTES.forEach(([fundoEsquerdo, , frenteDireita], i) => {
          const inicio = diagnostico + (i % 4) * 0.35;
          for (const canto of [fundoEsquerdo, frenteDireita]) {
            maquete.desenharMarco(
              canto,
              0.7 * trecho(tempo, inicio, inicio + 0.5, chegada)
            );
          }
        });
      }
    );

    maquete.comOpacidade(1 - trecho(tempo, aprovacao, aprovacao + 0.6), () =>
      desenharFolhaPresa(
        maquete,
        {
          ponto: [0, 0],
          nivel: 7,
          surgiu: trecho(tempo, projeto + 0.1, projeto + 0.8, chegada),
          largura: 11.4,
          larguraMinima: 58,
        },
        (folha) => {
          escreverNaFolha(maquete, folha, "CRF");
          desenharSelo(
            maquete,
            [folha.x + folha.largura / 2, folha.y + folha.altura * 0.6],
            folha.largura * 0.22,
            trecho(tempo, projeto + 0.8, projeto + 1.3, chegada)
          );
        }
      )
    );
    LOTES.forEach((lote, i) =>
      maquete.desenharFicha({
        lote,
        chegou: calcularChegadaDaFicha(tempo, aprovacao + 0.4, i),
      })
    );
  },
};
