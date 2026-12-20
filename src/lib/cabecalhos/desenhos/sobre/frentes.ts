import {
  chegada,
  fechar,
  formatarNumero,
  trecho,
  type Arvore,
  type Ponto,
} from "@/lib/casos-imovel/geometria";
import {
  CORES,
  FACE_CLARA,
  FACE_ESCURA,
  type Maquete,
  type RGB,
} from "@/lib/casos-imovel/maquete";
import { misturar } from "@/lib/cena-terreno/matematica";
import type { CenaCabecalho } from "../../cena";
import {
  calcularEspessuraDaMedicao,
  criarRetangulo,
  desenharVolume,
} from "../../volumes";
import {
  criarPecasDeArvores,
  criarSombraDePredio,
  criarVista,
  desenharJanelas,
  desenharPredio,
  pintarDoFundoParaFrente,
  tracejarVolume,
  type Retangulo,
} from "../pecas";
import { SOMBRA_CLARA } from "../relevo";

const MEIA_LARGURA = 22;
const MEIA_PROFUNDIDADE = 14;
const INICIO_DA_RUA = 9.6;
const LADO = 12.4;
const FUNDO = -11.6;
const FRENTE = 7.8;
const LOTE = criarRetangulo(-LADO, FUNDO, LADO, FRENTE);

const PREDIO: Retangulo = [-7.6, -7.6, 7.6, 2.8];
const ANDARES = 3;
const ALTURA_DO_ANDAR = 3.4;
const ALTURA_DO_PREDIO = ANDARES * ALTURA_DO_ANDAR;

const vizinhas: Arvore[] = [
  { x: -17.4, y: -9, raio: 1.9 },
  { x: -18, y: 4.4, raio: 1.6 },
  { x: 17.6, y: -8.2, raio: 1.7 },
  { x: 17.2, y: 5, raio: 1.9 },
];
const JARDIM: Arvore[] = [
  { x: -10, y: 5.2, raio: 1.3 },
  { x: 0, y: 5.6, raio: 1.1 },
  { x: 10, y: 5, raio: 1.4 },
  { x: 10.2, y: -9.2, raio: 1.4 },
];

/** Fora do centro, para a sombra acabar antes da borda: aqui não há caixa em volta. */
const calcularVista = criarVista({
  largura: 62,
  inclinacao: 0.66,
  foco: [3.3, 1.4],
  descida: -4,
});

/** O mesmo chão nas três frentes: só muda o que já foi feito nele. */
function desenharTerreno(maquete: Maquete, corDoLote: string, pintado: number) {
  maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE, SOMBRA_CLARA);
  maquete.pintarChao(
    criarRetangulo(
      -MEIA_LARGURA,
      INICIO_DA_RUA,
      MEIA_LARGURA,
      MEIA_PROFUNDIDADE
    ),
    CORES.rua
  );
  maquete.pintarChao(LOTE, corDoLote, pintado);
}

const contornarLote = (maquete: Maquete, proporcao = 1) =>
  maquete.tracar(
    maquete.noChao(fechar(LOTE)),
    proporcao,
    CORES.cobalto,
    maquete.espessuraDoFio() * 1.6
  );

const PONTOS_DO_TERRENO = [-8, -2.7, 2.7, 8].flatMap((x) =>
  [-8, -2, 4].map((y): Ponto => [x, y])
);
const MEDIDAS: { ponto: Ponto; texto: string }[] = [
  { ponto: [0, FRENTE], texto: `${formatarNumero(LADO * 2)} m` },
  {
    ponto: [-LADO, (FUNDO + FRENTE) / 2],
    texto: `${formatarNumero(FRENTE - FUNDO)} m`,
  },
];

/** Topografia: o lote é medido ponto a ponto. */
export const frenteTopografia: CenaCabecalho = {
  duracao: 4.8,
  calcularVista,
  desenhar(maquete, tempo) {
    const { ctx, camera, projetar } = maquete;
    desenharTerreno(maquete, "#FFFFFF", trecho(tempo, 2.8, 3.6));
    maquete.desenharSombras({ casas: [], arvores: vizinhas });
    contornarLote(maquete, trecho(tempo, 2.6, 3.8));

    ctx.fillStyle = CORES.campo;
    for (const [x, y] of PONTOS_DO_TERRENO) {
      const inicio = 1.4 + ((x + LADO) / (LADO * 2)) * 1.4;
      const surgiu = trecho(tempo, inicio, inicio + 0.4, chegada);
      if (!surgiu) continue;
      ctx.beginPath();
      ctx.arc(
        ...projetar(x, y),
        Math.max(1.7, camera.escala * 0.26) * surgiu,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    maquete.desenharObjetos({ casas: [], arvores: vizinhas });

    maquete.comOpacidade(1 - trecho(tempo, 3, 3.8), () =>
      maquete.tracar(
        maquete.noChao(fechar(LOTE)),
        trecho(tempo, 0.7, 2.6),
        CORES.campo,
        calcularEspessuraDaMedicao(maquete)
      )
    );
    LOTE.forEach((canto, i) =>
      maquete.desenharMarco(
        canto,
        0.8 * trecho(tempo, 0.2 + i * 0.45, 0.7 + i * 0.45, chegada)
      )
    );
    for (const { ponto, texto } of MEDIDAS) {
      maquete.escreverMedida(
        texto,
        projetar(...ponto),
        trecho(tempo, 3.8, 4.4)
      );
    }
  },
};

/** Engenharia e Construção: no mesmo lote, o projeto vira obra pronta. */
export const frenteEngenharia: CenaCabecalho = {
  duracao: 5.2,
  calcularVista,
  desenhar(maquete, tempo) {
    const erguido = trecho(tempo, 1.6, 4);
    const entregue = trecho(tempo, 4, 4.9);
    desenharTerreno(maquete, "#FFFFFF", 1);
    maquete.pintarChao(
      LOTE,
      CORES.terraBatida,
      trecho(tempo, 1.3, 1.8) * (1 - entregue)
    );
    contornarLote(maquete);
    const arvores = [
      ...vizinhas,
      ...(entregue
        ? JARDIM.map((arvore) => ({ ...arvore, raio: arvore.raio * entregue }))
        : []),
    ];
    maquete.desenharSombras({
      casas: erguido
        ? [criarSombraDePredio(PREDIO, ALTURA_DO_PREDIO * erguido - 1)]
        : [],
      arvores,
    });
    pintarDoFundoParaFrente(maquete, [
      ...criarPecasDeArvores(maquete, arvores),
      {
        ponto: [0, -2.4],
        desenhar: () => {
          desenharPredio(maquete, PREDIO, {
            andares: ANDARES,
            alturaDoAndar: ALTURA_DO_ANDAR,
            subida: erguido,
          });
          maquete.comOpacidade(
            trecho(tempo, 0.3, 1.1) * (1 - trecho(tempo, 3.4, 4)),
            () => tracejarVolume(maquete, PREDIO, ALTURA_DO_PREDIO)
          );
        },
      },
    ]);
  },
};

const AZUL_DA_UNIDADE: RGB = [195, 205, 247];
const tingir = (de: RGB, proporcao: number): RGB => [
  Math.round(misturar(de[0], AZUL_DA_UNIDADE[0], proporcao)),
  Math.round(misturar(de[1], AZUL_DA_UNIDADE[1], proporcao)),
  Math.round(misturar(de[2], AZUL_DA_UNIDADE[2], proporcao)),
];

/** De baixo para cima, as duas unidades de cada andar: a da direita fica atrás. */
const UNIDADES = Array.from({ length: ANDARES }, (_, andar) =>
  [1, -1].map((lado) => {
    const [x0, y0, x1, y1] = PREDIO;
    const planta: Retangulo = lado > 0 ? [0, y0, x1, y1] : [x0, y0, 0, y1];
    return {
      lado,
      andar,
      planta,
      piso: andar * ALTURA_DO_ANDAR,
      inicio: 0.8 + (andar * 2 + (lado > 0 ? 1 : 0)) * 0.4,
    };
  })
).flat();

/** Incorporação: o prédio pronto se divide, e cada unidade ganha a sua matrícula. */
export const frenteIncorporacao: CenaCabecalho = {
  duracao: 4.4,
  calcularVista,
  desenhar(maquete, tempo) {
    const { camera, projetar } = maquete;
    const arvores = [...vizinhas, ...JARDIM];
    desenharTerreno(maquete, "#FFFFFF", 1);
    maquete.pintarChao(LOTE, CORES.regular, trecho(tempo, 0.3, 1.1));
    contornarLote(maquete);
    maquete.desenharSombras({
      casas: [criarSombraDePredio(PREDIO, ALTURA_DO_PREDIO - 1)],
      arvores,
    });
    pintarDoFundoParaFrente(maquete, [
      ...criarPecasDeArvores(maquete, arvores),
      {
        ponto: [0, -2.4],
        desenhar: () => {
          for (const { planta, piso, inicio } of UNIDADES) {
            const registrada = trecho(tempo, inicio, inicio + 0.5);
            desenharVolume(maquete, [criarRetangulo(...planta)], {
              base: piso,
              altura: ALTURA_DO_ANDAR,
              corTopo: `rgb(${tingir(FACE_CLARA, registrada).join(",")})`,
              faceClara: tingir(FACE_CLARA, registrada * 0.8),
              faceEscura: tingir(FACE_ESCURA, registrada * 0.3),
            });
            desenharJanelas(maquete, planta, piso, ALTURA_DO_ANDAR);
          }
        },
      },
    ]);

    for (const { lado, andar, planta, piso, inicio } of UNIDADES) {
      const chegou = trecho(tempo, inicio + 0.2, inicio + 0.8, chegada);
      maquete.comOpacidade(chegou, () => {
        const [x0, y0, x1, y1] = planta;
        const largura = Math.max(17, camera.escala * 3);
        const parede = projetar(
          lado > 0 ? x1 : x0,
          lado > 0 ? y1 : (y0 + y1) / 2,
          piso + ALTURA_DO_ANDAR / 2
        );
        // A do andar do meio fica mais longe, para não cobrir as vizinhas.
        const distancia = camera.escala * 2.6 + (andar % 2) * largura * 1.2;
        const ponta = parede[0] + distancia * chegou * lado;
        maquete.contornar([parede, [ponta, parede[1]]], CORES.cobalto, 1.4);
        maquete.pintarFicha(
          ponta - (lado < 0 ? largura : 0),
          parede[1] - largura * 0.66,
          largura,
          criarRetangulo(...planta)
        );
      });
    }
  },
};
