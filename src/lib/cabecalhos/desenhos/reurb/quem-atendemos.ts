import {
  chegada,
  criarCasa,
  fechar,
  trecho,
  type Arvore,
} from "@/lib/casos-imovel/geometria";
import { CORES } from "@/lib/casos-imovel/maquete";
import type { CenaCabecalho } from "../../cena";
import { criarRetangulo } from "../../volumes";
import {
  criarPecasDeArvores,
  criarPecasDeCasas,
  criarSombraDePredio,
  criarVista,
  desenharFolhaPresa,
  desenharLinhasDeTexto,
  desenharSelo,
  pintarDoFundoParaFrente,
  type Retangulo,
} from "../pecas";
import { SOMBRA_CLARA } from "../relevo";
import { ALTURA_DA_PREFEITURA, desenharPrefeitura } from "./prefeitura";

const MEIA_LARGURA = 31;
const MEIA_PROFUNDIDADE = 14;
const PREFEITURA: Retangulo = [-26.4, -6.6, -15, 2];

const CLIENTES: { nome: string; area: Retangulo }[] = [
  { nome: "Prefeitura", area: [-30, -11, -11.4, 6.4] },
  { nome: "Associação", area: [-10, -11, 11.4, 6.4] },
  { nome: "Proprietário", area: [12.8, -11, 30, 6.4] },
];
const casas = [
  criarCasa({ x: -5.4, y: -6.4, largura: 5.2, profundidade: 5, giro: 0.05, altura: 2.6 }),
  criarCasa({ x: 1.4, y: -6.8, largura: 5, profundidade: 4.8, giro: -0.06, altura: 2.6 }),
  criarCasa({ x: 7.8, y: -6.2, largura: 4.8, profundidade: 5, giro: 0.04, altura: 2.6 }),
  criarCasa({ x: -5, y: 2, largura: 5, profundidade: 4.8, giro: -0.04, altura: 2.6 }),
  criarCasa({ x: 1.6, y: 2.2, largura: 5.2, profundidade: 4.8, giro: 0.03, altura: 2.6 }),
  criarCasa({ x: 8, y: 2, largura: 4.8, profundidade: 4.8, giro: -0.05, altura: 2.6 }),
  criarCasa({ x: 21.4, y: -2, largura: 8.6, profundidade: 8, giro: 0, altura: 3.4 }),
];
const arvores: Arvore[] = [
  { x: -28, y: 4.4, raio: 1.2 },
  { x: -13.4, y: -9, raio: 1.2 },
  { x: 14.8, y: -8.6, raio: 1.4 },
  { x: 28, y: 3.6, raio: 1.5 },
];

/** O mesmo trabalho técnico, para quem quer que tenha a iniciativa. */
export const quemAtendemos: CenaCabecalho = {
  duracao: 4.6,
  calcularVista: criarVista({
    largura: 76,
    giro: -0.3,
    inclinacao: 0.7,
    descida: 3.8,
  }),
  desenhar(maquete, tempo) {
    const { noChao, pintarChao } = maquete;
    const fio = maquete.espessuraDoFio();
    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE, SOMBRA_CLARA);
    CLIENTES.forEach(({ nome, area }, i) => {
      const inicio = 0.4 + i * 0.9;
      const contorno = criarRetangulo(...area);
      pintarChao(contorno, "#FFFFFF");
      pintarChao(contorno, CORES.regular, trecho(tempo, inicio + 0.8, inicio + 1.4));
      maquete.contornar(noChao(fechar(contorno)), "#C9CEE2", fio);
      maquete.tracar(
        noChao(fechar(contorno)),
        trecho(tempo, inicio, inicio + 0.9),
        CORES.cobalto,
        fio * 1.8
      );
      maquete.escreverNoChao(
        nome,
        [(area[0] + area[2]) / 2, 10],
        2.5,
        trecho(tempo, inicio, inicio + 0.5)
      );
    });

    maquete.desenharSombras({
      casas: [
        ...casas,
        criarSombraDePredio(PREFEITURA, ALTURA_DA_PREFEITURA - 1),
      ],
      arvores,
    });
    pintarDoFundoParaFrente(maquete, [
      ...criarPecasDeCasas(maquete, casas),
      ...criarPecasDeArvores(maquete, arvores),
      {
        ponto: [-20.7, -2.3],
        desenhar: () => desenharPrefeitura(maquete, PREFEITURA),
      },
    ]);

    CLIENTES.forEach(({ area }, i) => {
      const inicio = 0.9 + i * 0.9;
      desenharFolhaPresa(
        maquete,
        {
          ponto: [(area[0] + area[2]) / 2, -2.2],
          pe: i === 1 ? 0 : 5.4,
          nivel: 9,
          surgiu: trecho(tempo, inicio, inicio + 0.6, chegada),
          largura: 7.2,
          larguraMinima: 34,
        },
        (folha) => {
          desenharLinhasDeTexto(maquete, folha, [0.18, 0.3, 0.42]);
          desenharSelo(
            maquete,
            [folha.x + folha.largura / 2, folha.y + folha.altura * 0.71],
            folha.largura * 0.22,
            trecho(tempo, inicio + 0.5, inicio + 0.9, chegada)
          );
        }
      );
    });
  },
};
