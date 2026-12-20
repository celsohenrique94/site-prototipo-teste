import {
  chegada,
  criarCasa,
  trecho,
  type Arvore,
  type Ponto,
} from "@/lib/casos-imovel/geometria";
import { CORES, type Maquete } from "@/lib/casos-imovel/maquete";
import type { CenaCabecalho } from "../../cena";
import {
  calcularProximidade,
  criarRetangulo,
  desenharVolume,
  elevar,
} from "../../volumes";
import {
  criarSombraDePredio,
  criarVista,
  desenharFolhaPresa,
  desenharJanelas,
  linear,
  type AreaDaFolha,
  type Retangulo,
} from "../pecas";
import { SOMBRA_CLARA } from "../relevo";

const MEIA_LARGURA = 26;
const MEIA_PROFUNDIDADE = 15;
const OBRA: Retangulo = [1, -8, 19, 5];
const ALTURA_DA_FUNDACAO = 0.8;
const ALTURA_DO_PISO = 3.6;
const TOTAL_DE_PISOS = 2;
const LAJE = 0.4;

/** A barra do cronograma anda junto com a parte da obra que ela representa. */
const ETAPAS = [
  { nome: "Fundação", inicio: 0.7, fim: 1.6 },
  { nome: "Estrutura", inicio: 1.5, fim: 2.9 },
  { nome: "Paredes", inicio: 2.7, fim: 3.9 },
  { nome: "Cobertura", inicio: 3.8, fim: 4.8 },
];
const INICIO_DO_CRONOGRAMA = ETAPAS[0].inicio;
const FIM_DO_CRONOGRAMA = ETAPAS[ETAPAS.length - 1].fim;

const PILARES = [2, 7.4, 12.6, 18].flatMap((x) =>
  [-7, 4].map((y): Ponto => [x, y])
);
const telhado = criarCasa({
  x: 10,
  y: -1.5,
  largura: 19.6,
  profundidade: 14.6,
  giro: 0,
  altura: 0.3,
});
const arvores: Arvore[] = [
  { x: -6, y: -11, raio: 1.7 },
  { x: -21.6, y: -11, raio: 1.6 },
  { x: 23, y: -10.4, raio: 1.5 },
  { x: 23, y: 8, raio: 1.4 },
];

function desenharCronograma(maquete: Maquete, tempo: number, folha: AreaDaFolha) {
  const { ctx } = maquete;
  const { x, y, largura, altura } = folha;
  const margem = largura * 0.09;
  const corpo = Math.max(9.5, largura * 0.078);
  const esquerda = x + margem;
  const util = largura - margem * 2;
  const naLinhaDoTempo = (instante: number) =>
    (instante - INICIO_DO_CRONOGRAMA) /
    (FIM_DO_CRONOGRAMA - INICIO_DO_CRONOGRAMA);

  maquete.escrever(
    "Cronograma",
    esquerda,
    y + margem + corpo,
    corpo * 1.08,
    CORES.tinta
  );
  ETAPAS.forEach(({ nome, inicio, fim }, i) => {
    const linha = y + altura * (0.34 + i * 0.165);
    maquete.escrever(nome, esquerda, linha, corpo * 0.86, CORES.apoio, 600);
    const de = esquerda + util * naLinhaDoTempo(inicio);
    const comprimento = esquerda + util * naLinhaDoTempo(fim) - de;
    const espessura = Math.max(3.5, altura * 0.045);
    ctx.fillStyle = "#DDE1EE";
    ctx.fillRect(de, linha + altura * 0.026, comprimento, espessura);
    ctx.fillStyle = CORES.cobalto;
    ctx.fillRect(
      de,
      linha + altura * 0.026,
      comprimento * trecho(tempo, inicio, fim, linear),
      espessura
    );
  });
}

function desenharObra(maquete: Maquete, tempo: number) {
  const [fundacao, estrutura, paredes, cobertura] = ETAPAS.map(
    ({ inicio, fim }) => trecho(tempo, inicio, fim, linear)
  );
  const contorno = criarRetangulo(...OBRA);
  desenharVolume(maquete, [contorno], {
    base: 0,
    altura: ALTURA_DA_FUNDACAO * fundacao,
    corTopo: "#F4F4F0",
  });
  const pilaresOrdenados = [...PILARES].sort(
    (a, b) => calcularProximidade(maquete, a) - calcularProximidade(maquete, b)
  );
  for (let piso = 0; piso < TOTAL_DE_PISOS; piso++) {
    const base = ALTURA_DA_FUNDACAO + piso * ALTURA_DO_PISO;
    const peDireito = ALTURA_DO_PISO - LAJE;
    const parte = piso / TOTAL_DE_PISOS;
    const pilares = peDireito * trecho(estrutura, parte, parte + 0.35);
    const parede = peDireito * trecho(paredes, parte, parte + 0.5);
    desenharVolume(maquete, [contorno], {
      base,
      altura: parede,
      corTopo: "#F7F8FC",
    });
    for (const [x, y] of pilaresOrdenados) {
      desenharVolume(
        maquete,
        [criarRetangulo(x - 0.45, y - 0.45, x + 0.45, y + 0.45)],
        {
          base: base + parede,
          altura: Math.max(0, pilares - parede),
          corTopo: "#FFFFFF",
        }
      );
    }
    if (parede >= peDireito * 0.98) {
      desenharJanelas(maquete, OBRA, base, peDireito);
    }
    const laje = trecho(estrutura, parte + 0.35, parte + 0.5);
    maquete.comOpacidade(laje, () =>
      desenharVolume(maquete, [contorno], {
        base: base + peDireito,
        altura: LAJE * laje,
        corTopo: "#FFFFFF",
      })
    );
  }
  const coberta = chegada(cobertura);
  const topo = ALTURA_DA_FUNDACAO + TOTAL_DE_PISOS * ALTURA_DO_PISO;
  maquete.comOpacidade(Math.min(1, cobertura * 2), () =>
    elevar(maquete, topo + 6 * (1 - coberta), () =>
      maquete.desenharObjetos({ casas: [telhado], arvores: [] })
    )
  );
}

/** O cronograma e a obra andam juntos: cada barra cheia é uma etapa erguida. */
export const gestaoDaObra: CenaCabecalho = {
  duracao: 5.4,
  calcularVista: criarVista({ largura: 64, inclinacao: 0.62, descida: 4 }),
  desenhar(maquete, tempo) {
    const erguida = trecho(tempo, 1.4, 4);
    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE, SOMBRA_CLARA);
    maquete.pintarChao(
      criarRetangulo(-MEIA_LARGURA, 10.6, MEIA_LARGURA, MEIA_PROFUNDIDADE),
      CORES.rua
    );
    maquete.pintarChao(criarRetangulo(-2, -11, 22, 8), CORES.terraBatida);
    maquete.desenharSombras({
      casas: erguida ? [criarSombraDePredio(OBRA, 8 * erguida - 1)] : [],
      arvores,
    });
    const atras = ({ x, y }: Arvore) =>
      calcularProximidade(maquete, [x, y]) < calcularProximidade(maquete, [10, -1.5]);
    maquete.desenharObjetos({ casas: [], arvores: arvores.filter(atras) });
    desenharObra(maquete, tempo);
    maquete.desenharObjetos({
      casas: [],
      arvores: arvores.filter((arvore) => !atras(arvore)),
    });

    desenharFolhaPresa(
      maquete,
      {
        ponto: [-14, 1],
        nivel: 3,
        surgiu: trecho(tempo, 0.1, 0.8, chegada),
        largura: 20,
        larguraMinima: 112,
        proporcao: 1,
      },
      (folha) => desenharCronograma(maquete, tempo, folha)
    );
  },
};
