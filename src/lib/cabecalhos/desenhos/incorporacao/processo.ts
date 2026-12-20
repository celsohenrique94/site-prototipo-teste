import {
  chegada,
  criarCasa,
  fechar,
  trecho,
  type Arvore,
  type Ponto,
} from "@/lib/casos-imovel/geometria";
import { CORES } from "@/lib/casos-imovel/maquete";
import type { CenaCabecalho } from "../../cena";
import { calcularEspessuraDaMedicao, criarRetangulo } from "../../volumes";
import {
  criarPecasDeArvores,
  criarPecasDeCasas,
  criarSombraDePredio,
  criarVista,
  desenharFolhaPresa,
  desenharPredio,
  desenharSelo,
  escreverNaFolha,
  pintarDoFundoParaFrente,
  tracejarVolume,
  type Retangulo,
} from "../pecas";

const MEIA_LARGURA = 28;
const MEIA_PROFUNDIDADE = 17;
const LOTE = criarRetangulo(-14, -13, 14, 10.6);
const TORRES: Retangulo[] = [
  [2.6, -8.6, 11, 4],
  [-11, -8.6, -2.6, 4],
];
const ANDARES = 4;
const ALTURA_DO_ANDAR = 2.9;
const ALTURA_DA_TORRE = ANDARES * ALTURA_DO_ANDAR;

const casas = [
  criarCasa({ x: -21, y: -6, largura: 7.6, profundidade: 8, giro: 0.03, altura: 3 }),
  criarCasa({ x: 21, y: -7, largura: 7.6, profundidade: 8, giro: -0.04, altura: 3 }),
];
const arvores: Arvore[] = [
  { x: -22, y: 6.4, raio: 1.6 },
  { x: 21.4, y: 5, raio: 1.7 },
];
/** Jardim do condomínio, plantado só na entrega. */
const JARDIM: Arvore[] = [
  { x: 0, y: -9.6, raio: 1.5 },
  { x: 0, y: 7, raio: 1.2 },
  { x: -12.4, y: 7.6, raio: 1.2 },
  { x: 12.2, y: 7.4, raio: 1.3 },
];

const FINS = [1.8, 3.6, 5.4, 7.6, 9.6];

/** Estudo do terreno, projetos, registro, obra e entrega, no mesmo lote. */
export const processoIncorporacao: CenaCabecalho = {
  duracao: FINS[FINS.length - 1],
  fins: FINS,
  calcularVista: criarVista({ largura: 72, inclinacao: 0.64, descida: 6 }),
  desenhar(maquete, tempo) {
    const { noChao, pintarChao } = maquete;
    const fio = maquete.espessuraDoFio();
    const [estudo, projetos, registro, obra] = FINS;
    const erguida = trecho(tempo, registro + 0.1, obra - 0.2);
    const entregue = trecho(tempo, obra + 0.1, obra + 0.8);

    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE);
    pintarChao(
      criarRetangulo(-MEIA_LARGURA, 12, MEIA_LARGURA, MEIA_PROFUNDIDADE),
      CORES.rua
    );
    pintarChao(LOTE, "#FFFFFF", trecho(tempo, estudo, estudo + 0.5));
    pintarChao(LOTE, CORES.terraBatida, erguida * (1 - entregue));
    pintarChao(LOTE, CORES.regular, entregue);
    maquete.tracar(
      noChao(fechar(LOTE)),
      trecho(tempo, estudo, estudo + 0.8),
      CORES.cobalto,
      fio * 1.6
    );

    const plantadas = entregue
      ? JARDIM.map((arvore) => ({ ...arvore, raio: arvore.raio * entregue }))
      : [];
    maquete.desenharSombras({
      casas: erguida
        ? [
            ...casas,
            ...TORRES.map((torre) =>
              criarSombraDePredio(torre, ALTURA_DA_TORRE * erguida - 1)
            ),
          ]
        : casas,
      arvores: [...arvores, ...plantadas],
    });
    pintarDoFundoParaFrente(maquete, [
      ...criarPecasDeCasas(maquete, casas),
      ...criarPecasDeArvores(maquete, [...arvores, ...plantadas]),
      ...TORRES.map((torre) => ({
        ponto: [(torre[0] + torre[2]) / 2, -2.3] as Ponto,
        desenhar: () => {
          desenharPredio(maquete, torre, {
            andares: ANDARES,
            alturaDoAndar: ALTURA_DO_ANDAR,
            subida: erguida,
          });
          maquete.comOpacidade(
            trecho(tempo, estudo + 0.6, estudo + 1.4) * (1 - erguida),
            // Azul médio: aparece sobre o chão claro e sobre o fundo da seção.
            () => tracejarVolume(maquete, torre, ALTURA_DA_TORRE, "#7D8EE8")
          );
        },
      })),
    ]);

    maquete.comOpacidade(1 - trecho(tempo, estudo, estudo + 0.7), () => {
      maquete.tracar(
        noChao(fechar(LOTE), 1.6),
        trecho(tempo, 0.4, 1.6),
        CORES.campo,
        calcularEspessuraDaMedicao(maquete)
      );
      LOTE.forEach((canto, i) =>
        maquete.desenharMarco(
          canto,
          trecho(tempo, 0.1 + i * 0.3, 0.6 + i * 0.3, chegada)
        )
      );
    });

    maquete.comOpacidade(1 - trecho(tempo, registro, registro + 0.6), () =>
      desenharFolhaPresa(
        maquete,
        {
          ponto: [0, -2],
          nivel: 5,
          surgiu: trecho(tempo, projetos + 0.1, projetos + 0.8, chegada),
          largura: 14,
          larguraMinima: 76,
          proporcao: 1.2,
        },
        (folha) => {
          escreverNaFolha(maquete, folha, "Memorial");
          desenharSelo(
            maquete,
            [folha.x + folha.largura / 2, folha.y + folha.altura * 0.6],
            folha.largura * 0.2,
            trecho(tempo, projetos + 0.8, projetos + 1.3, chegada)
          );
        }
      )
    );

    TORRES.forEach((torre, i) =>
      [0.28, 0.72].forEach((lado, unidade) => {
        const inicio = obra + 0.5 + (i * 2 + unidade) * 0.22;
        maquete.desenharFicha({
          lote: criarRetangulo(...torre),
          posicao: [torre[0] + (torre[2] - torre[0]) * lado, -2.3],
          base: ALTURA_DA_TORRE,
          chegou: 0.8 * trecho(tempo, inicio, inicio + 0.7, chegada),
          largura: Math.max(20, maquete.camera.escala * 3.8),
        });
      })
    );
  },
};
