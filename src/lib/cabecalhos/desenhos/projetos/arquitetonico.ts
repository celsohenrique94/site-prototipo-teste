import {
  chegada,
  criarCasa,
  fechar,
  formatarNumero,
  trecho,
  type Arvore,
} from "@/lib/casos-imovel/geometria";
import { CORES } from "@/lib/casos-imovel/maquete";
import type { CenaCabecalho } from "../../cena";
import { criarRetangulo, desenharVolume, elevar } from "../../volumes";
import { criarVista } from "../pecas";
import { SOMBRA_CLARA } from "../relevo";

const MEIA_LARGURA = 17;
const MEIA_PROFUNDIDADE = 12;
const PE_DIREITO = 2.8;
const LARGURA_DA_CASA = 20;
const PROFUNDIDADE_DA_CASA = 13;

const PLANTA = criarRetangulo(
  -LARGURA_DA_CASA / 2,
  -PROFUNDIDADE_DA_CASA / 2,
  LARGURA_DA_CASA / 2,
  PROFUNDIDADE_DA_CASA / 2
);
/** Vão de cada cômodo: o que sobra entre eles são as paredes. */
const COMODOS = [
  criarRetangulo(-9.6, -6.1, 0.4, 0.8),
  criarRetangulo(0.8, -6.1, 9.6, 0.8),
  criarRetangulo(-9.6, 1.2, -3.6, 6.1),
  criarRetangulo(-3.2, 1.2, 3, 6.1),
  criarRetangulo(3.4, 1.2, 9.6, 6.1),
];
const telhado = criarCasa({
  x: 0,
  y: 0,
  largura: LARGURA_DA_CASA + 1.6,
  profundidade: PROFUNDIDADE_DA_CASA + 1.6,
  giro: 0,
  altura: 0.3,
});
const arvores: Arvore[] = [
  { x: -14.4, y: -9, raio: 1.7 },
  { x: 14, y: -9, raio: 1.6 },
  { x: 14.6, y: 4, raio: 1.4 },
  { x: 9, y: 10, raio: 1 },
];

/** Da planta no papel às paredes e ao telhado: a casa inteira antes de existir. */
export const arquitetonico: CenaCabecalho = {
  duracao: 5.4,
  calcularVista: criarVista({ largura: 47, inclinacao: 0.74, descida: 2.4 }),
  desenhar(maquete, tempo) {
    const { noChao, projetar, tracar } = maquete;
    const fio = maquete.espessuraDoFio();
    const erguida = trecho(tempo, 2.3, 3.5);

    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE, SOMBRA_CLARA);
    maquete.pintarChao(PLANTA, "#FFFFFF");
    maquete.desenharSombras({
      casas: erguida ? [{ ...telhado, altura: PE_DIREITO * erguida }] : [],
      arvores,
    });
    maquete.desenharObjetos({ casas: [], arvores });

    maquete.pintarChao(PLANTA, "#FFFFFF");
    tracar(
      noChao(fechar(PLANTA)),
      trecho(tempo, 0.2, 1.3),
      CORES.cobalto,
      fio * 2
    );
    COMODOS.forEach((comodo, i) =>
      tracar(
        noChao(fechar(comodo)),
        trecho(tempo, 0.8 + i * 0.18, 1.6 + i * 0.18),
        CORES.cobalto,
        fio * 1.3
      )
    );
    desenharVolume(maquete, [PLANTA, ...COMODOS], {
      base: 0,
      altura: PE_DIREITO * erguida,
      corTopo: "#C9D2F5",
    });

    const coberta = trecho(tempo, 3.4, 4.8, chegada);
    maquete.comOpacidade(coberta, () =>
      elevar(maquete, PE_DIREITO + 14 - 6 * coberta, () =>
        maquete.desenharObjetos({ casas: [telhado], arvores: [] })
      )
    );

    const medida = trecho(tempo, 1.6, 2.2);
    maquete.escreverMedida(
      `${formatarNumero(LARGURA_DA_CASA)} m`,
      projetar(0, PROFUNDIDADE_DA_CASA / 2 + 2.4),
      medida
    );
    maquete.escreverMedida(
      `${formatarNumero(PROFUNDIDADE_DA_CASA)} m`,
      projetar(-LARGURA_DA_CASA / 2 - 3, 0),
      medida
    );
  },
};
