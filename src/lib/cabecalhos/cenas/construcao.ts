import {
  chegada,
  criarCasa,
  criarSorteio,
  fechar,
  plantarArvores,
  trecho,
  type Ponto,
} from "@/lib/casos-imovel/geometria";
import { CORES, type Maquete } from "@/lib/casos-imovel/maquete";
import { misturar } from "@/lib/cena-terreno/matematica";
import type { CenaCabecalho } from "../cena";
import {
  calcularEspessuraDaMedicao,
  calcularProximidade,
  criarRetangulo,
  desenharVolume,
  elevar,
} from "../volumes";

const MEIA_LARGURA = 30;
const MEIA_PROFUNDIDADE = 22;
const FRENTE = 7;
const ESQUERDA = -13;
const ALTURA_DA_FUNDACAO = 0.7;
const ALTURA_DO_PISO = 3.8;
const ESPESSURA_DA_LAJE = 0.4;
const FIM_DA_ESTRUTURA = 5.4;

const PLANTA = criarRetangulo(ESQUERDA, -8, 13, FRENTE);
const LAJE = criarRetangulo(ESQUERDA - 0.5, -8.5, 13.5, FRENTE + 0.5);
const CANTEIRO = criarRetangulo(-17, -12, 17, 11.5);
const CALCADA = criarRetangulo(-3, FRENTE, 3, 15);

/** Instante em que começam os pilares e a laje de cada piso. */
const PISOS = [
  { pilares: 2.5, laje: 3.3 },
  { pilares: 3.9, laje: 4.7 },
];

const eixosDosPilares = [-12.4, -4.1, 4.1, 12.4].flatMap((x) =>
  [-7.4, -0.5, 6.4].map((y): Ponto => [x, y])
);

const telhado = criarCasa({
  x: 0,
  y: -0.5,
  largura: 28.4,
  profundidade: 17.4,
  giro: 0,
  altura: 0.3,
});

const arvores = plantarArvores({
  sorte: criarSorteio(21),
  quantidade: 24,
  meiaLargura: MEIA_LARGURA,
  meiaProfundidade: MEIA_PROFUNDIDADE,
  casas: [],
  ocupado: (x, y) =>
    (Math.abs(x) < 17 && y > -12 && y < 11) ||
    (Math.abs(x) < 5.5 && y > 0) ||
    y > 13,
});

function desenharBlocos(
  maquete: Maquete,
  lado: number,
  base: number,
  altura: number
) {
  [...eixosDosPilares]
    .sort(
      (a, b) =>
        calcularProximidade(maquete, a) - calcularProximidade(maquete, b)
    )
    .forEach(([x, y]) =>
      desenharVolume(
        maquete,
        [criarRetangulo(x - lado / 2, y - lado / 2, x + lado / 2, y + lado / 2)],
        { base, altura, corTopo: "#FFFFFF" }
      )
    );
}

function desenharJanelas(maquete: Maquete, piso: number) {
  const { projetar, pintarForma } = maquete;
  const peitoril = piso + 1;
  const verga = piso + 2.7;
  for (let i = 0; i < 6; i++) {
    const x = ESQUERDA + 1.5 + i * 4.1;
    pintarForma(
      [
        projetar(x, FRENTE, peitoril),
        projetar(x + 2.6, FRENTE, peitoril),
        projetar(x + 2.6, FRENTE, verga),
        projetar(x, FRENTE, verga),
      ],
      "rgba(29,39,122,.34)"
    );
  }
  for (let i = 0; i < 3; i++) {
    const y = -6.6 + i * 4.6;
    pintarForma(
      [
        projetar(ESQUERDA, y, peitoril),
        projetar(ESQUERDA, y + 2.6, peitoril),
        projetar(ESQUERDA, y + 2.6, verga),
        projetar(ESQUERDA, y, verga),
      ],
      "rgba(29,39,122,.2)"
    );
  }
}

function desenharObra(maquete: Maquete, tempo: number) {
  desenharBlocos(
    maquete,
    2.4,
    0,
    ALTURA_DA_FUNDACAO * trecho(tempo, 1.6, 2.4, chegada)
  );

  desenharVolume(maquete, [PLANTA], {
    base: 0,
    altura: ALTURA_DA_FUNDACAO * trecho(tempo, 2.2, 2.8),
    corTopo: "#F4F4F0",
  });

  PISOS.forEach(({ pilares, laje }, i) => {
    const piso = ALTURA_DA_FUNDACAO + i * ALTURA_DO_PISO;
    const peDireito = ALTURA_DO_PISO - ESPESSURA_DA_LAJE;
    const paredes =
      peDireito *
      trecho(tempo, FIM_DA_ESTRUTURA + i * 0.6, FIM_DA_ESTRUTURA + 0.9 + i * 0.6);
    const alturaDosPilares =
      peDireito * trecho(tempo, pilares, pilares + 0.8);

    desenharVolume(maquete, [PLANTA], {
      base: piso,
      altura: paredes,
      corTopo: "#F7F8FC",
    });
    // Os pilares aparecem só acima da parede que já subiu.
    desenharBlocos(
      maquete,
      0.9,
      piso + paredes,
      Math.max(0, alturaDosPilares - paredes)
    );
    if (paredes >= peDireito * 0.98) desenharJanelas(maquete, piso);

    const lancada = trecho(tempo, laje, laje + 0.6);
    maquete.comOpacidade(lancada, () =>
      desenharVolume(maquete, [LAJE], {
        base: piso + peDireito,
        altura: ESPESSURA_DA_LAJE * lancada,
        corTopo: "#FFFFFF",
      })
    );
  });

  const coberta = trecho(tempo, 6.9, 7.8, chegada);
  const topo = ALTURA_DA_FUNDACAO + PISOS.length * ALTURA_DO_PISO;
  elevar(maquete, topo + 7 * (1 - coberta), () =>
    maquete.comOpacidade(coberta, () =>
      maquete.desenharObjetos({ casas: [telhado], arvores: [] })
    )
  );
}

/** A obra sobe do ponto marcado no chão até o telhado. */
export const construcao: CenaCabecalho = {
  duracao: 9,
  calcularVista(tempo, compacta) {
    const subida = trecho(tempo, 2, 7.6);
    return {
      giro: misturar(-0.5, -0.4, subida),
      inclinacao: misturar(0.8, 0.66, subida),
      largura: misturar(compacta ? 90 : 100, compacta ? 80 : 94, subida),
      foco: [compacta ? 0 : 1, 0],
      descida: misturar(1, compacta ? 3 : 4, subida),
    };
  },
  desenhar(maquete, tempo) {
    const { noChao, pintarChao } = maquete;
    const acabamento = trecho(tempo, 7.6, 8.6);
    const erguida = trecho(tempo, 3, 7);

    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE);
    pintarChao(
      criarRetangulo(-MEIA_LARGURA, 15, MEIA_LARGURA, MEIA_PROFUNDIDADE),
      CORES.rua
    );
    pintarChao(
      CANTEIRO,
      CORES.terraBatida,
      trecho(tempo, 1.2, 1.8) * (1 - acabamento)
    );
    pintarChao(CANTEIRO, CORES.verde, acabamento);
    pintarChao(CALCADA, "#FFFFFF", acabamento);

    const crescidas = arvores.map((arvore) => ({
      ...arvore,
      raio:
        arvore.raio *
        (Math.abs(arvore.x) < 20 ? misturar(0.45, 1, acabamento) : 1),
    }));
    const sombraDaObra = criarCasa({
      x: 0,
      y: -0.5,
      largura: 26,
      profundidade: 15,
      giro: 0,
      altura: 9 * erguida - 1,
    });
    maquete.desenharSombras({
      casas: erguida ? [sombraDaObra] : [],
      arvores: crescidas,
    });

    const opacidadeDaMarcacao = 1 - trecho(tempo, 2.6, 3.3);
    maquete.comOpacidade(opacidadeDaMarcacao, () =>
      maquete.tracar(
        noChao(fechar(PLANTA)),
        trecho(tempo, 0.4, 1.6),
        CORES.campo,
        calcularEspessuraDaMedicao(maquete)
      )
    );

    const atras = (y: number) => y < 0;
    maquete.desenharObjetos({
      casas: [],
      arvores: crescidas.filter(({ y }) => atras(y)),
    });
    desenharObra(maquete, tempo);
    maquete.desenharObjetos({
      casas: [],
      arvores: crescidas.filter(({ y }) => !atras(y)),
    });
    maquete.comOpacidade(opacidadeDaMarcacao, () =>
      PLANTA.forEach((canto, i) =>
        maquete.desenharMarco(
          canto,
          trecho(tempo, 0.2 + i * 0.2, 0.7 + i * 0.2, chegada)
        )
      )
    );
  },
};
