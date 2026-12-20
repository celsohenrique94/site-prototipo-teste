import {
  chegada,
  criarCasa,
  fechar,
  trecho,
  type Arvore,
  type Poligono,
} from "@/lib/casos-imovel/geometria";
import { CORES, type Maquete } from "@/lib/casos-imovel/maquete";
import type { CenaCabecalho } from "../../cena";
import { criarRetangulo } from "../../volumes";
import {
  criarVista,
  desenharFolhaPresa,
  desenharSelo,
  escreverNaFolha,
  type AreaDaFolha,
} from "../pecas";
import { SOMBRA_CLARA } from "../relevo";

const MEIA_LARGURA = 26;
const MEIA_PROFUNDIDADE = 15;
const LOTE = criarRetangulo(-12, -9, 12, 9);
const casa = criarCasa({
  x: 0,
  y: 1,
  largura: 13,
  profundidade: 9,
  giro: 0,
  altura: 3.4,
});
const arvores: Arvore[] = [
  { x: -9.6, y: -6.4, raio: 1.5 },
  { x: 9.4, y: -6, raio: 1.7 },
  { x: -20, y: 6, raio: 1.6 },
  { x: 20.6, y: 5.6, raio: 1.5 },
];

function desenharMatricula(
  maquete: Maquete,
  { x, y, largura, altura }: AreaDaFolha,
  averbada: number
) {
  const espaco: [number, number, number, number] = [
    x + largura * 0.2,
    y + altura * 0.34,
    largura * 0.6,
    altura * 0.52,
  ];
  const lote = maquete.reduzir(LOTE, espaco);
  maquete.pintarForma(lote, "rgba(29,39,122,.12)");
  maquete.contornar(fechar(lote), CORES.cobalto, 1.3);
  const construcao: Poligono = maquete.reduzir(casa.cantos, espaco, LOTE);
  maquete.comOpacidade(averbada, () =>
    maquete.pintarForma(construcao, CORES.cobalto)
  );
}

const DOCUMENTOS = [
  { titulo: "Alvará", x: -17.6, instante: 0.3 },
  { titulo: "Habite-se", x: 0, instante: 3 },
  { titulo: "Matrícula", x: 17.6, instante: 4 },
];

/** O alvará abre a obra, o habite-se a encerra e a casa entra na matrícula. */
export const doAlvaraAAverbacao: CenaCabecalho = {
  duracao: 5.8,
  calcularVista: criarVista({
    largura: 66,
    giro: -0.28,
    inclinacao: 0.66,
    descida: 6,
  }),
  desenhar(maquete, tempo) {
    const { noChao, pintarChao } = maquete;
    const fio = maquete.espessuraDoFio();
    const erguida = trecho(tempo, 1.4, 2.8);
    const regular = trecho(tempo, 4.8, 5.4);

    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE, SOMBRA_CLARA);
    pintarChao(
      criarRetangulo(-MEIA_LARGURA, 10.4, MEIA_LARGURA, MEIA_PROFUNDIDADE),
      CORES.rua
    );
    pintarChao(LOTE, "#FFFFFF");
    pintarChao(LOTE, CORES.regular, regular);
    maquete.contornar(noChao(fechar(LOTE)), CORES.cobalto, fio * 1.5);
    maquete.tracar(
      noChao(fechar(casa.cantos)),
      trecho(tempo, 0.9, 1.6),
      CORES.cobalto,
      fio * 1.6
    );

    const casas = erguida ? [{ ...casa, altura: casa.altura * erguida }] : [];
    maquete.desenharSombras({ casas, arvores });
    maquete.comOpacidade(Math.min(1, erguida * 3), () =>
      maquete.desenharObjetos({ casas, arvores: [] })
    );
    maquete.desenharObjetos({ casas: [], arvores });

    for (const { titulo, x, instante } of DOCUMENTOS) {
      desenharFolhaPresa(
        maquete,
        {
          ponto: [x, -7],
          nivel: 4,
          surgiu: trecho(tempo, instante, instante + 0.7, chegada),
          largura: 12.4,
          larguraMinima: 68,
          proporcao: 1.16,
        },
        (folha) => {
          escreverNaFolha(maquete, folha, titulo);
          const saiu = trecho(tempo, instante + 0.6, instante + 1.1, chegada);
          if (titulo === "Matrícula") {
            desenharMatricula(maquete, folha, saiu);
          } else {
            desenharSelo(
              maquete,
              [folha.x + folha.largura / 2, folha.y + folha.altura * 0.6],
              folha.largura * 0.19,
              saiu
            );
          }
        }
      );
    }
  },
};
