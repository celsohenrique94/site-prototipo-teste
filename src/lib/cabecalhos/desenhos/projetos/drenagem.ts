import {
  criarCasa,
  criarSorteio,
  trecho,
  type Arvore,
  type Poligono,
  type Ponto,
} from "@/lib/casos-imovel/geometria";
import { CORES, type Maquete } from "@/lib/casos-imovel/maquete";
import { misturar } from "@/lib/cena-terreno/matematica";
import type { CenaCabecalho } from "../../cena";
import { criarRetangulo, desenharVolume } from "../../volumes";
import { criarVista, linear } from "../pecas";
import { SOMBRA_CLARA } from "../relevo";

const MEIA_LARGURA = 26;
const FRENTE = 14;
const ESPESSURA_DO_SOLO = 7;
/** À esquerda o terreno termina no córrego que recebe a água. */
const MARGEM = -20.5;
const NIVEL_DO_CORREGO = -4.6;
const AZUL_DA_AGUA = "#8B9CF0";

const BOCAS_DE_LOBO = [-13, 2, 17];
const RUA = criarRetangulo(MARGEM, 2.6, MEIA_LARGURA, 11);
const CALCADA_DA_FRENTE = criarRetangulo(MARGEM, 11, MEIA_LARGURA, FRENTE);
const CALCADA_DO_FUNDO = criarRetangulo(MARGEM, 0, MEIA_LARGURA, 2.6);

/** A galeria desce para o córrego: a água anda sozinha, só com a inclinação. */
const calcularGaleria = (x: number) =>
  misturar(-4.1, -2.7, (x - MARGEM) / (MEIA_LARGURA - MARGEM));
const ALTURA_DA_GALERIA = 1.3;

const casas = [
  criarCasa({ x: -13, y: -7, largura: 9, profundidade: 7, giro: 0.02, altura: 3.2 }),
  criarCasa({ x: 2, y: -7, largura: 8.4, profundidade: 7, giro: -0.03, altura: 5 }),
  criarCasa({ x: 17, y: -7, largura: 9, profundidade: 7, giro: 0.03, altura: 3.2 }),
];
const arvores: Arvore[] = [
  { x: -5.6, y: -9, raio: 1.7 },
  { x: 9.6, y: -9.6, raio: 1.9 },
  { x: 9.8, y: -4.4, raio: 1.3 },
  { x: -19, y: -4, raio: 1.2 },
  { x: 24, y: -10, raio: 1.5 },
];

const sorte = criarSorteio(3);
const gotas = Array.from({ length: 90 }, () => ({
  x: misturar(-MEIA_LARGURA, MEIA_LARGURA, sorte()),
  y: misturar(-13, 13, sorte()),
  fase: sorte() * 15,
}));
const pocas = Array.from({ length: 7 }, (_, i): Poligono => {
  const x = -17 + i * 6.4;
  const raio = 2 + sorte() * 1.3;
  return Array.from({ length: 18 }, (_item, n): Ponto => {
    const angulo = (n / 18) * Math.PI * 2;
    return [x + Math.cos(angulo) * raio * 1.5, 8.6 + Math.sin(angulo) * raio * 0.7];
  });
});

function desenharChuva(maquete: Maquete, tempo: number) {
  const { projetar, contornar } = maquete;
  maquete.comOpacidade(
    trecho(tempo, 0.1, 0.5) * (1 - trecho(tempo, 2.4, 3)) * 0.8,
    () => {
      for (const { x, y, fase } of gotas) {
        const z = 15 - ((tempo * 24 + fase) % 15);
        contornar(
          [projetar(x, y, z), projetar(x, y, z + 1.5)],
          AZUL_DA_AGUA,
          1.1
        );
      }
    }
  );
}

/** A face da frente é cortada para mostrar a galeria embaixo da rua. */
function desenharGaleria(maquete: Maquete, tempo: number) {
  const { ctx, camera, projetar, pintarForma, contornar } = maquete;
  const fio = maquete.espessuraDoFio();
  const naFace = (x: number, z: number) => projetar(x, FRENTE, z);
  const trechoDaGaleria = (x0: number, x1: number): Poligono => [
    naFace(x0, calcularGaleria(x0)),
    naFace(x1, calcularGaleria(x1)),
    naFace(x1, calcularGaleria(x1) + ALTURA_DA_GALERIA),
    naFace(x0, calcularGaleria(x0) + ALTURA_DA_GALERIA),
  ];

  for (const x of BOCAS_DE_LOBO) {
    const fundo = calcularGaleria(x) + ALTURA_DA_GALERIA * 0.6;
    const poco = [
      naFace(x - 0.8, 0),
      naFace(x + 0.8, 0),
      naFace(x + 0.8, fundo),
      naFace(x - 0.8, fundo),
    ];
    pintarForma(poco, "#FFFFFF");
    contornar([poco[0], poco[3]], CORES.cobalto, fio);
    contornar([poco[1], poco[2]], CORES.cobalto, fio);
    maquete.comOpacidade(trecho(tempo, 1.5, 2), () =>
      maquete.tracar(
        [naFace(x, 0), naFace(x, fundo)],
        trecho(tempo, 1.5, 2.1),
        AZUL_DA_AGUA,
        camera.escala * 0.8
      )
    );
  }

  const inteira = trechoDaGaleria(MARGEM, MEIA_LARGURA - 3);
  pintarForma(inteira, "#FFFFFF");
  const cheia = trecho(tempo, 1.9, 3.4);
  if (cheia) {
    const inicio = misturar(MEIA_LARGURA - 3, MARGEM, cheia);
    pintarForma(trechoDaGaleria(inicio, MEIA_LARGURA - 3), AZUL_DA_AGUA);
    const meio = (x: number) =>
      naFace(x, calcularGaleria(x) + ALTURA_DA_GALERIA / 2);
    ctx.save();
    ctx.setLineDash([camera.escala * 1.1, camera.escala * 1.5]);
    ctx.lineDashOffset = -tempo * camera.escala * 6;
    contornar(
      [meio(MEIA_LARGURA - 3.4), meio(inicio + 0.4)],
      "#FFFFFF",
      Math.max(1.4, camera.escala * 0.28)
    );
    ctx.restore();
  }
  contornar([...inteira, inteira[0]], CORES.cobalto, fio * 1.2);
  // As ligações entram na galeria: apaga o traço que passaria por cima delas.
  for (const x of BOCAS_DE_LOBO) {
    const topo = calcularGaleria(x) + ALTURA_DA_GALERIA;
    contornar(
      [naFace(x - 0.6, topo), naFace(x + 0.6, topo)],
      cheia > 0.5 ? AZUL_DA_AGUA : "#FFFFFF",
      fio * 1.6
    );
  }
}

/** A chuva entra pelas bocas de lobo, corre pela galeria e deixa a rua seca. */
export const drenagem: CenaCabecalho = {
  duracao: 5.6,
  calcularVista: criarVista({ largura: 66, inclinacao: 0.6, descida: -2.4 }),
  desenhar(maquete, tempo) {
    const { pintarChao, noChao } = maquete;
    const alagada = trecho(tempo, 0.6, 1.7) * (1 - trecho(tempo, 2.2, 3.8));

    maquete.desenharSombraDaBase(MEIA_LARGURA, FRENTE, SOMBRA_CLARA);
    desenharVolume(
      maquete,
      [criarRetangulo(MARGEM, -FRENTE, MEIA_LARGURA, FRENTE)],
      {
        base: -ESPESSURA_DO_SOLO,
        altura: ESPESSURA_DO_SOLO,
        corTopo: CORES.terreno,
        faceClara: [226, 230, 244],
        faceEscura: [190, 198, 226],
      }
    );
    pintarChao(RUA, "#DDE1EE");
    pintarChao(CALCADA_DO_FUNDO, "#FFFFFF");
    pintarChao(CALCADA_DA_FRENTE, "#FFFFFF");
    for (const x of BOCAS_DE_LOBO) {
      pintarChao(criarRetangulo(x - 1.3, 10.4, x + 1.3, 11.6), CORES.cobalto);
    }
    for (const poca of pocas) {
      pintarChao(poca, "rgba(139,156,240,.75)", alagada);
    }

    const subiu = 0.7 * trecho(tempo, 2.8, 4.2);
    desenharVolume(
      maquete,
      [criarRetangulo(-MEIA_LARGURA, -FRENTE, MARGEM, FRENTE)],
      {
        base: -ESPESSURA_DO_SOLO,
        altura: ESPESSURA_DO_SOLO + NIVEL_DO_CORREGO + subiu,
        corTopo: "#AEBBF2",
        faceClara: [205, 213, 245],
        faceEscura: [150, 165, 232],
      }
    );

    maquete.desenharSombras({ casas, arvores });
    maquete.desenharObjetos({ casas, arvores });
    desenharGaleria(maquete, tempo);

    const jorro = trecho(tempo, 3.2, 3.8, linear);
    const saida = calcularGaleria(MARGEM) + ALTURA_DA_GALERIA / 2;
    maquete.tracar(
      [
        maquete.projetar(MARGEM, FRENTE, saida),
        maquete.projetar(MARGEM - 1.4, FRENTE, saida - 0.3),
        noChao([[MARGEM - 2, FRENTE]], NIVEL_DO_CORREGO + subiu)[0],
      ],
      jorro,
      AZUL_DA_AGUA,
      maquete.camera.escala * 0.9
    );
    desenharChuva(maquete, tempo);
  },
};
