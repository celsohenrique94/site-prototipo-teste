import {
  calcularCentro,
  fechar,
  trecho,
  type Poligono,
} from "@/lib/casos-imovel/geometria";
import { CORES } from "@/lib/casos-imovel/maquete";
import type { CenaCabecalho } from "../../cena";
import { criarRetangulo } from "../../volumes";
import {
  criarPecasDeArvores,
  criarPecasDeCasas,
  criarSombraDePredio,
  criarVista,
  pintarDoFundoParaFrente,
  type Retangulo,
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
import { ALTURA_DA_PREFEITURA, desenharPrefeitura } from "./prefeitura";

/** A prefeitura ocupa a primeira coluna; o núcleo fica com as outras três. */
const DO_NUCLEO = [1, 2, 3, 5, 6, 7];
const lotes = DO_NUCLEO.map((i) => LOTES[i]);
const casas = DO_NUCLEO.map((i) => CASAS[i]);
const arvores = ARVORES.filter(({ x }) => x > -13);
const PRACA = criarRetangulo(-29, -17, -16.4, 17);
const PREDIO: Retangulo = [-27, -7, -19, 4];

/** O caminho sai da prefeitura, corre pela rua e entra em cada lote. */
const TRONCO: Poligono = [
  [-18, 0],
  [22.4, 0],
];
const RAMAIS = lotes.map((lote): Poligono => {
  const [x, y] = calcularCentro(lote);
  return [
    [x, 0],
    [x, Math.sign(y) * 5.4],
  ];
});

/** Interesse social: o poder público leva a regularização a cada lote. */
export const reurbS: CenaCabecalho = {
  duracao: 5.4,
  calcularVista: criarVista({ largura: 76, inclinacao: 0.74, descida: 2.8 }),
  desenhar(maquete, tempo) {
    const { noChao, pintarChao } = maquete;
    const fio = maquete.espessuraDoFio();
    const regular = (i: number) => {
      const inicio = 2.4 + (i % 3) * 0.4;
      return trecho(tempo, inicio, inicio + 0.6);
    };

    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE, SOMBRA_CLARA);
    desenharChao(maquete, {
      ruaAberta: trecho(tempo, 1.6, 2.6),
      divisas: trecho(tempo, 1.6, 2.8),
      regular,
      lotes,
    });
    pintarChao(PRACA, "#FFFFFF");
    maquete.contornar(noChao(fechar(PRACA)), CORES.cobalto, fio * 1.5);
    maquete.escreverNoChao("Prefeitura", [-22.7, 10.4], 2.4, 1);

    maquete.tracar(
      noChao(TRONCO),
      trecho(tempo, 0.6, 2),
      CORES.cobalto,
      fio * 2.6
    );
    RAMAIS.forEach((ramal, i) => {
      const inicio = 1.1 + (i % 3) * 0.35;
      maquete.tracar(
        noChao(ramal),
        trecho(tempo, inicio, inicio + 0.7),
        CORES.cobalto,
        fio * 2.6
      );
    });

    maquete.desenharSombras({
      casas: [...casas, criarSombraDePredio(PREDIO, ALTURA_DA_PREFEITURA - 1)],
      arvores,
    });
    pintarDoFundoParaFrente(maquete, [
      ...criarPecasDeCasas(maquete, casas),
      ...criarPecasDeArvores(maquete, arvores),
      { ponto: [-23, -1], desenhar: () => desenharPrefeitura(maquete, PREDIO) },
    ]);
    lotes.forEach((lote, i) =>
      maquete.desenharFicha({
        lote,
        chegou: calcularChegadaDaFicha(tempo, 3.4, i % 3),
      })
    );
  },
};
