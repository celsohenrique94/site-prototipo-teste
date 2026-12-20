import {
  calcularCentro,
  chegada,
  criarCasa,
  criarMuro,
  fechar,
  formatarNumero,
  misturarPontos,
  trecho,
  type Arvore,
  type Poligono,
  type Ponto,
} from "@/lib/casos-imovel/geometria";
import { CORES, type Maquete } from "@/lib/casos-imovel/maquete";
import { misturar } from "@/lib/cena-terreno/matematica";
import type { CenaCabecalho } from "../cena";
import { calcularEspessuraDaMedicao, criarRetangulo } from "../volumes";

const MEIA_LARGURA = 30;
const MEIA_PROFUNDIDADE = 21;
const INICIO_DA_MEDICAO = 0.7;
const FIM_DA_MEDICAO = 3.9;
const INICIO_DA_PLANTA = 3.8;

const LOTE: Poligono = [
  [-21, -14],
  [12, -16],
  [21, 10],
  [-18, 10],
];
const MARGEM_DA_FOLHA = criarRetangulo(-28.4, -19.4, 28.4, 19.4);
const INICIO_DA_RUA = 12.4;
const ESTACAO: Ponto = [2, 5];

const casas = [
  criarCasa({ x: -7, y: -4, largura: 13, profundidade: 9, giro: 0.04, altura: 3.4 }),
  criarCasa({ x: 8.5, y: -9, largura: 7, profundidade: 5.4, giro: -0.05, altura: 2.6 }),
];

const arvores: Arvore[] = [
  { x: -16, y: 5, raio: 2.1 },
  { x: -10, y: 6.4, raio: 1.5 },
  { x: 12.5, y: 3.4, raio: 2.2 },
  { x: 15.6, y: 6.6, raio: 1.5 },
  { x: -16.6, y: -9.8, raio: 1.7 },
  { x: -1, y: -12.4, raio: 1.6 },
];

/** Árvores de fora do lote: fazem parte da paisagem, mas não da planta. */
const arvoresVizinhas: Arvore[] = [
  { x: -26, y: -4, raio: 2 },
  { x: -26, y: 7, raio: 1.5 },
  { x: -24.6, y: -16, raio: 1.7 },
  { x: 19, y: -14.6, raio: 2.1 },
  { x: 24.6, y: -8, raio: 1.7 },
  { x: 25.6, y: 3, raio: 2 },
];

const muros = LOTE.flatMap((canto, i) =>
  // A frente do lote fica aberta para a rua.
  i === 2 ? [] : criarMuro(canto, LOTE[(i + 1) % LOTE.length])
);

/** Tudo o que a equipe mede, na ordem em que a mira gira. */
const pontosMedidos = [
  ...LOTE,
  ...casas.flatMap(({ cantos }) => cantos),
  ...arvores.map(({ x, y }): Ponto => [x, y]),
].sort((a, b) => calcularDirecao(a) - calcularDirecao(b));

function calcularDirecao([x, y]: Ponto) {
  return Math.atan2(y - ESTACAO[1], x - ESTACAO[0]);
}

const instanteDaMedida = (indice: number) =>
  INICIO_DA_MEDICAO +
  ((FIM_DA_MEDICAO - INICIO_DA_MEDICAO) * indice) / pontosMedidos.length;

const criarCirculo = (x: number, y: number, raio: number): Poligono =>
  Array.from({ length: 20 }, (_, i) => {
    const angulo = (i / 20) * Math.PI * 2;
    return [x + Math.cos(angulo) * raio, y + Math.sin(angulo) * raio];
  });

function desenharTripe(maquete: Maquete, chegou: number) {
  const { projetar, contornar, pintarForma } = maquete;
  const [x, y] = ESTACAO;
  const altura = 4.2 * chegou;
  const espessura = calcularEspessuraDaMedicao(maquete);
  for (const [pernaX, pernaY] of [
    [-1.3, -0.9],
    [1.3, -0.9],
    [0, 1.5],
  ]) {
    contornar(
      [projetar(x + pernaX, y + pernaY), projetar(x, y, altura)],
      CORES.cobalto,
      espessura
    );
  }
  const [cabecaX, cabecaY] = projetar(x, y, altura);
  const lado = Math.max(4, maquete.camera.escala * 0.75);
  const cabeca: Poligono = [
    [cabecaX - lado, cabecaY - lado * 1.9],
    [cabecaX + lado, cabecaY - lado * 1.9],
    [cabecaX + lado, cabecaY],
    [cabecaX - lado, cabecaY],
  ];
  pintarForma(cabeca, "#FFFFFF");
  contornar(fechar(cabeca), CORES.cobalto, espessura * 0.8);
}

/** A mira passa por cada ponto; o que já foi medido fica marcado. */
function desenharMedicao(maquete: Maquete, tempo: number) {
  const { ctx, camera, projetar, contornar } = maquete;
  const espessura = calcularEspessuraDaMedicao(maquete);
  const raio = Math.max(2.6, camera.escala * 0.42);
  const mira = projetar(...ESTACAO, 5);

  pontosMedidos.forEach((ponto, i) => {
    const inicio = instanteDaMedida(i);
    if (tempo < inicio) return;
    const alvo = projetar(...ponto, 0.6);
    maquete.comOpacidade(1 - trecho(tempo, inicio + 0.1, inicio + 0.55), () =>
      contornar([mira, alvo], CORES.campo, espessura * 0.8)
    );
    ctx.beginPath();
    ctx.arc(
      ...alvo,
      raio * trecho(tempo, inicio, inicio + 0.25, chegada),
      0,
      Math.PI * 2
    );
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.strokeStyle = CORES.campo;
    ctx.lineWidth = espessura * 0.9;
    ctx.stroke();
  });
}

function desenharPlanta(maquete: Maquete, tempo: number) {
  const { noChao, projetar, tracar, contornar } = maquete;
  const fio = maquete.espessuraDoFio();
  const caneta = (inicio: number, duracao = 0.9) =>
    trecho(tempo, INICIO_DA_PLANTA + inicio, INICIO_DA_PLANTA + inicio + duracao);

  tracar(noChao(fechar(MARGEM_DA_FOLHA)), caneta(0.3, 1.2), "#9AA3CE", fio * 0.7);
  tracar(
    noChao([
      [MARGEM_DA_FOLHA[0][0], INICIO_DA_RUA],
      [MARGEM_DA_FOLHA[1][0], INICIO_DA_RUA],
    ]),
    caneta(0.4),
    "#9AA3CE",
    fio * 0.9
  );
  tracar(noChao(fechar(LOTE)), caneta(0.2, 1.3), CORES.cobalto, fio * 1.9);

  casas.forEach(({ cantos }, i) => {
    const pronta = caneta(0.7 + i * 0.2);
    maquete.pintarChao(cantos, "rgba(29,39,122,.14)", pronta);
    tracar(noChao(fechar(cantos)), pronta, CORES.cobalto, fio * 1.3);
    tracar(noChao([cantos[0], cantos[2]]), pronta, CORES.cobalto, fio * 0.6);
    tracar(noChao([cantos[1], cantos[3]]), pronta, CORES.cobalto, fio * 0.6);
  });
  arvores.forEach(({ x, y, raio }, i) => {
    const pronta = caneta(0.9 + i * 0.08, 0.6);
    tracar(
      noChao(fechar(criarCirculo(x, y, raio))),
      pronta,
      "#6E7BBE",
      fio * 0.8
    );
    maquete.comOpacidade(pronta, () => {
      contornar(noChao([[x - 0.5, y], [x + 0.5, y]]), "#6E7BBE", fio * 0.8);
      contornar(noChao([[x, y - 0.5], [x, y + 0.5]]), "#6E7BBE", fio * 0.8);
    });
  });

  const centro = calcularCentro(LOTE);
  LOTE.forEach((canto, i) => {
    const proximo = LOTE[(i + 1) % LOTE.length];
    const medida = Math.hypot(proximo[0] - canto[0], proximo[1] - canto[1]);
    const meio = misturarPontos(canto, proximo, 0.5);
    const distancia = Math.hypot(meio[0] - centro[0], meio[1] - centro[1]);
    maquete.escreverMedida(
      `${formatarNumero(medida)} m`,
      projetar(...misturarPontos(meio, centro, i === 2 ? 0 : -3.2 / distancia)),
      caneta(1.9 + i * 0.12, 0.5)
    );
  });
}

/** O terreno é medido ponto a ponto e vira planta. */
export const topografia: CenaCabecalho = {
  duracao: 6.8,
  calcularVista(tempo, compacta) {
    const doAlto = trecho(tempo, 4.2, 6);
    return {
      giro: misturar(-0.46, -0.2, doAlto),
      inclinacao: misturar(0.74, 1.12, doAlto),
      largura: compacta ? 82 : 94,
      foco: [0, 0],
      descida: misturar(2, 0, doAlto),
    };
  },
  desenhar(maquete, tempo) {
    const virouPlanta = trecho(
      tempo,
      INICIO_DA_PLANTA + 0.8,
      INICIO_DA_PLANTA + 1.7
    );
    const emPe = 1 - virouPlanta;

    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE);
    maquete.pintarChao(LOTE, CORES.verde);
    maquete.pintarChao(
      criarRetangulo(
        -MEIA_LARGURA,
        INICIO_DA_RUA,
        MEIA_LARGURA,
        MEIA_PROFUNDIDADE
      ),
      CORES.rua
    );
    maquete.pintarChao(
      criarRetangulo(
        -MEIA_LARGURA,
        -MEIA_PROFUNDIDADE,
        MEIA_LARGURA,
        MEIA_PROFUNDIDADE
      ),
      "#FFFFFF",
      virouPlanta
    );
    desenharPlanta(maquete, tempo);

    const objetos = {
      casas: casas.map((casa) => ({ ...casa, altura: casa.altura * emPe })),
      arvores: [...arvores, ...arvoresVizinhas],
      muros,
    };
    maquete.comOpacidade(emPe, () => {
      maquete.desenharSombras(objetos);
      maquete.desenharObjetos(objetos, () => 1.5 * emPe);
      desenharMedicao(maquete, tempo);
      desenharTripe(maquete, trecho(tempo, 0.1, 0.7, chegada));
    });
  },
};
