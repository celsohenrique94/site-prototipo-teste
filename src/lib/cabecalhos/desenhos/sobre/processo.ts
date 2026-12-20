import {
  chegada,
  criarCasa,
  fechar,
  trecho,
  type Arvore,
  type Poligono,
  type Ponto,
} from "@/lib/casos-imovel/geometria";
import { CORES } from "@/lib/casos-imovel/maquete";
import type { CenaCabecalho } from "../../cena";
import {
  calcularEspessuraDaMedicao,
  criarRetangulo,
  elevar,
} from "../../volumes";
import {
  criarPecasDeArvores,
  criarPecasDeCasas,
  criarSombraDePredio,
  criarVista,
  desenharFolhaPresa,
  desenharLinhasDeTexto,
  desenharPredio,
  desenharSelo,
  escreverNaFolha,
  pintarDoFundoParaFrente,
  tracejarVolume,
  type Retangulo,
} from "../pecas";

const MEIA_LARGURA = 27;
const MEIA_PROFUNDIDADE = 16;
/** Como a matrícula descreve o lote e como ele é de verdade. */
const LOTE_NO_PAPEL = criarRetangulo(-10, -11.6, 10, 8.6);
const LOTE: Poligono = [
  [-11.4, -12.6],
  [10.6, -11.6],
  [12.6, 8.6],
  [-10.4, 8.6],
];
const CASA: Retangulo = [-6.4, -7.6, 6.8, 2.6];
const ANDARES = 2;
const ALTURA_DO_ANDAR = 3.2;
const ALTURA_DAS_PAREDES = ANDARES * ALTURA_DO_ANDAR;
const PLANTA = criarRetangulo(...CASA);
const PAREDES_INTERNAS: Poligono[] = [
  [
    [-6.4, -2.2],
    [6.8, -2.2],
  ],
  [
    [-0.6, -7.6],
    [-0.6, 2.6],
  ],
];
const telhado = criarCasa({
  x: 0.2,
  y: -2.5,
  largura: 14.6,
  profundidade: 11.6,
  giro: 0,
  altura: 0.3,
});

const vizinhas = [
  criarCasa({ x: -19.6, y: -5, largura: 8, profundidade: 8.4, giro: 0.04, altura: 3 }),
  criarCasa({ x: 20, y: -5.6, largura: 7.6, profundidade: 8, giro: -0.04, altura: 3 }),
];
const arvores: Arvore[] = [
  { x: -20.6, y: 6, raio: 1.7 },
  { x: 20.8, y: 5.4, raio: 1.6 },
  { x: -15, y: -12.4, raio: 1.4 },
];
/** Plantado só quando a obra termina. */
const JARDIM: Arvore[] = [
  { x: -8, y: 5.8, raio: 1.4 },
  { x: 9.6, y: 5.6, raio: 1.5 },
  { x: 8.6, y: -9, raio: 1.4 },
];

const FINS = [2, 4, 5.8, 7.4, 10.2];

/** Diagnóstico, levantamento, projeto, aprovação e execução, no mesmo lote. */
export const processoSobre: CenaCabecalho = {
  duracao: FINS[FINS.length - 1],
  fins: FINS,
  calcularVista: criarVista({
    largura: 72,
    inclinacao: 0.66,
    foco: [3.7, 1.6],
    descida: 0,
  }),
  desenhar(maquete, tempo) {
    const { ctx, noChao, pintarChao, tracar } = maquete;
    const fio = maquete.espessuraDoFio();
    const [diagnostico, levantamento, projeto, aprovacao] = FINS;
    const erguida = trecho(tempo, aprovacao + 0.1, aprovacao + 1.3);
    const coberta = trecho(tempo, aprovacao + 1.2, aprovacao + 1.8, chegada);
    const pronta = trecho(tempo, aprovacao + 1.7, aprovacao + 2.3);

    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE);
    pintarChao(
      criarRetangulo(-MEIA_LARGURA, 10.4, MEIA_LARGURA, MEIA_PROFUNDIDADE),
      CORES.rua
    );
    pintarChao(LOTE, "#FFFFFF", trecho(tempo, levantamento, levantamento + 0.5));
    pintarChao(LOTE, CORES.terraBatida, erguida * (1 - pronta));
    pintarChao(LOTE, CORES.regular, pronta);

    maquete.comOpacidade(
      trecho(tempo, 0.8, 1.4) *
        (1 - trecho(tempo, levantamento - 0.5, levantamento)),
      () => {
        ctx.save();
        ctx.setLineDash([fio * 4, fio * 3]);
        maquete.contornar(
          noChao(fechar(LOTE_NO_PAPEL)),
          CORES.cobalto,
          fio * 1.5
        );
        ctx.restore();
      }
    );
    tracar(
      noChao(fechar(LOTE)),
      trecho(tempo, levantamento, levantamento + 0.8),
      CORES.cobalto,
      fio * 1.6
    );
    maquete.comOpacidade(1 - erguida, () =>
      [fechar(PLANTA), ...PAREDES_INTERNAS].forEach((linha, i) => {
        const inicio = levantamento + 0.4 + i * 0.25;
        tracar(
          noChao(linha),
          trecho(tempo, inicio, inicio + 0.7),
          CORES.cobalto,
          fio * (i ? 1 : 1.5)
        );
      })
    );

    const plantadas = pronta
      ? JARDIM.map((arvore) => ({ ...arvore, raio: arvore.raio * pronta }))
      : [];
    maquete.desenharSombras({
      casas: erguida
        ? [
            ...vizinhas,
            criarSombraDePredio(CASA, ALTURA_DAS_PAREDES * erguida - 1),
          ]
        : vizinhas,
      arvores: [...arvores, ...plantadas],
    });
    pintarDoFundoParaFrente(maquete, [
      ...criarPecasDeCasas(maquete, vizinhas),
      ...criarPecasDeArvores(maquete, [...arvores, ...plantadas]),
      {
        ponto: [0, -2.5],
        desenhar: () => {
          desenharPredio(maquete, CASA, {
            andares: ANDARES,
            alturaDoAndar: ALTURA_DO_ANDAR,
            subida: erguida,
          });
          maquete.comOpacidade(coberta, () =>
            elevar(maquete, ALTURA_DAS_PAREDES + 5 * (1 - coberta), () =>
              maquete.desenharObjetos({ casas: [telhado], arvores: [] })
            )
          );
          maquete.comOpacidade(
            trecho(tempo, levantamento + 0.9, levantamento + 1.5) *
              (1 - erguida),
            // Azul médio: aparece sobre o chão claro e sobre o fundo da seção.
            () => tracejarVolume(maquete, CASA, ALTURA_DAS_PAREDES, "#7D8EE8")
          );
        },
      },
    ]);

    maquete.comOpacidade(
      1 - trecho(tempo, levantamento, levantamento + 0.7),
      () => {
        tracar(
          noChao(fechar(LOTE)),
          trecho(tempo, diagnostico + 0.3, diagnostico + 1.6),
          CORES.campo,
          calcularEspessuraDaMedicao(maquete)
        );
        LOTE.forEach((canto, i) => {
          const inicio = diagnostico + 0.1 + i * 0.3;
          maquete.desenharMarco(
            canto,
            trecho(tempo, inicio, inicio + 0.5, chegada)
          );
        });
      }
    );

    const folha = {
      ponto: [0, -2] as Ponto,
      largura: 12,
      larguraMinima: 62,
    };
    maquete.comOpacidade(1 - trecho(tempo, diagnostico, diagnostico + 0.5), () =>
      desenharFolhaPresa(
        maquete,
        { ...folha, nivel: 4, surgiu: trecho(tempo, 0.2, 0.9, chegada) },
        (area) => {
          escreverNaFolha(maquete, area, "Matrícula");
          const miniatura = maquete.reduzir(LOTE_NO_PAPEL, [
            area.x + area.largura * 0.2,
            area.y + area.altura * 0.34,
            area.largura * 0.6,
            area.altura * 0.5,
          ]);
          maquete.contornar(fechar(miniatura), CORES.cobalto, 1.6);
        }
      )
    );
    maquete.comOpacidade(1 - trecho(tempo, aprovacao, aprovacao + 0.5), () =>
      desenharFolhaPresa(
        maquete,
        {
          ...folha,
          nivel: ALTURA_DAS_PAREDES + 1,
          pe: ALTURA_DAS_PAREDES,
          surgiu: trecho(tempo, projeto + 0.1, projeto + 0.7, chegada),
        },
        (area) => {
          desenharLinhasDeTexto(maquete, area, [0.16, 0.26, 0.36]);
          desenharSelo(
            maquete,
            [area.x + area.largura / 2, area.y + area.altura * 0.68],
            area.largura * 0.2,
            trecho(tempo, projeto + 0.7, projeto + 1.2, chegada)
          );
        }
      )
    );
    maquete.desenharFicha({
      lote: LOTE,
      posicao: [0.2, -2.5],
      base: ALTURA_DAS_PAREDES + 3,
      chegou: 0.8 * trecho(tempo, aprovacao + 2, aprovacao + 2.7, chegada),
      largura: Math.max(34, maquete.camera.escala * 6),
      construcao: { contorno: PLANTA, proporcao: 1 },
    });
  },
};
