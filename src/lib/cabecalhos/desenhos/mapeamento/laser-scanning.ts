import {
  criarSorteio,
  trecho,
  type Poligono,
  type Ponto,
} from "@/lib/casos-imovel/geometria";
import { CORES, type Maquete } from "@/lib/casos-imovel/maquete";
import type { CenaCabecalho } from "../../cena";
import {
  calcularEspessuraDaMedicao,
  criarCirculo,
  criarRetangulo,
  desenharVolume,
} from "../../volumes";
import {
  criarVista,
  linear,
  pintarDoFundoParaFrente,
  type Retangulo,
} from "../pecas";
import { SOMBRA_CLARA } from "../relevo";

const MEIA_LARGURA = 20;
const MEIA_PROFUNDIDADE = 13;
const PE_DIREITO = 8.5;
const ESTACAO: Ponto = [-2, 5];
const ALTURA_DO_APARELHO = 3.6;
const INICIO_DA_VARREDURA = 0.6;
const FIM_DA_VARREDURA = 3.3;

/** As duas paredes do fundo, num bloco só; as da frente ficam abertas para se ver dentro. */
const PAREDES: Poligono = [
  [-19, -12],
  [19, -12],
  [19, 12],
  [18, 12],
  [18, -11],
  [-19, -11],
];
const MAQUINA: Retangulo = [-14, -8, -5, -2];
const ALTURA_DA_MAQUINA = 3.8;
const TANQUE = { x: 8, y: -4.6, raio: 3.4, altura: 5.4 };
const PILARES: Ponto[] = [
  [-15, 8],
  [14, 7],
];
const TUBO: [number, number, number][] = [
  [-9.5, -5, ALTURA_DA_MAQUINA],
  [-9.5, -5, 7],
  [8, -4.6, 7],
  [8, -4.6, TANQUE.altura],
];

interface PontoMedido {
  x: number;
  y: number;
  z: number;
  /** Momento da volta do aparelho, de 0 a 1, em que o ponto é registrado. */
  captura: number;
}

const calcularCaptura = (x: number, y: number) =>
  (Math.atan2(y - ESTACAO[1], x - ESTACAO[0]) + Math.PI) / (Math.PI * 2);

const nuvem: PontoMedido[] = (() => {
  const sorte = criarSorteio(9);
  const pontos: PontoMedido[] = [];
  const somar = (x: number, y: number, z: number) =>
    pontos.push({ x, y, z, captura: calcularCaptura(x, y) });
  const espalhar = (
    quantidade: number,
    criar: (a: number, b: number) => [number, number, number]
  ) => {
    for (let i = 0; i < quantidade; i++) somar(...criar(sorte(), sorte()));
  };
  const naCaixa = ([x0, y0, x1, y1]: Retangulo, altura: number, total: number) => {
    espalhar(total, (a, b) => [x0 + (x1 - x0) * a, y1, altura * b]);
    espalhar(total * 0.7, (a, b) => [x0, y0 + (y1 - y0) * a, altura * b]);
  };

  espalhar(620, (a, b) => [-19 + 37 * a, -11, PE_DIREITO * b]);
  espalhar(380, (a, b) => [18, -11 + 23 * a, PE_DIREITO * b]);
  espalhar(420, (a, b) => [-19 + 37 * a, -11 + 23 * b, 0]);
  naCaixa(MAQUINA, ALTURA_DA_MAQUINA, 190);
  espalhar(150, (a, b) => [-14 + 9 * a, -8 + 6 * b, ALTURA_DA_MAQUINA]);
  espalhar(320, (a, b) => [
    TANQUE.x + Math.cos(Math.PI * (a * 1.2 + 0.1)) * TANQUE.raio,
    TANQUE.y + Math.sin(Math.PI * (a * 1.2 + 0.1)) * TANQUE.raio,
    TANQUE.altura * b,
  ]);
  for (const [x, y] of PILARES) {
    naCaixa([x - 0.6, y - 0.6, x + 0.6, y + 0.6], PE_DIREITO, 60);
  }
  espalhar(150, (a, b) => [-9.5 + 17.5 * a, -4.8, 7 + (b - 0.5) * 0.5]);
  return pontos;
})();

const corPorAltura = (z: number) =>
  z < 2.4 ? CORES.cobalto : z < 5.4 ? "#5C6BC4" : "#8B9CF0";

function desenharNuvem(maquete: Maquete, varredura: number) {
  const { ctx, camera, projetar } = maquete;
  const lado = Math.max(1.2, camera.escala * 0.2);
  for (const { x, y, z, captura } of nuvem) {
    if (captura > varredura) continue;
    const [telaX, telaY] = projetar(x, y, z);
    ctx.fillStyle = corPorAltura(z);
    ctx.fillRect(telaX - lado / 2, telaY - lado / 2, lado, lado);
  }
}

function desenharModelo(maquete: Maquete) {
  const { projetar, contornar, camera } = maquete;
  const bloco = (contorno: Poligono, altura: number) =>
    desenharVolume(maquete, [contorno], { base: 0, altura, corTopo: "#FFFFFF" });

  bloco(PAREDES, PE_DIREITO);
  pintarDoFundoParaFrente(maquete, [
    {
      ponto: [TANQUE.x, TANQUE.y],
      desenhar: () =>
        bloco(criarCirculo(TANQUE.x, TANQUE.y, TANQUE.raio), TANQUE.altura),
    },
    {
      ponto: [-9.5, -5],
      desenhar: () => bloco(criarRetangulo(...MAQUINA), ALTURA_DA_MAQUINA),
    },
    ...PILARES.map(([x, y]) => ({
      ponto: [x, y] as Ponto,
      desenhar: () =>
        bloco(criarRetangulo(x - 0.6, y - 0.6, x + 0.6, y + 0.6), PE_DIREITO),
    })),
  ]);
  const tubo = TUBO.map(([x, y, z]) => projetar(x, y, z));
  contornar(tubo, "#8F98BF", Math.max(3, camera.escala * 0.75));
  contornar(tubo, "#DDE1F1", Math.max(1.4, camera.escala * 0.36));
}

/** Até onde o feixe chega antes de encontrar o limite da sala. */
function calcularAlcance(angulo: number): Ponto {
  const [x, y] = ESTACAO;
  const cosseno = Math.cos(angulo);
  const seno = Math.sin(angulo);
  const ateX = (cosseno > 0 ? 18 - x : -19 - x) / (cosseno || 1e-6);
  const ateY = (seno > 0 ? 12 - y : -11 - y) / (seno || 1e-6);
  const alcance = Math.min(ateX, ateY);
  return [x + cosseno * alcance, y + seno * alcance];
}

function desenharAparelho(maquete: Maquete, tempo: number, varredura: number) {
  const { projetar, contornar } = maquete;
  const [x, y] = ESTACAO;
  const espessura = calcularEspessuraDaMedicao(maquete);
  const opacidade = trecho(tempo, 0.1, 0.5) * (1 - trecho(tempo, 3.6, 4.2));
  maquete.comOpacidade(opacidade, () => {
    for (const [dx, dy] of [
      [-1.1, -0.7],
      [1.1, -0.7],
      [0, 1.3],
    ]) {
      contornar(
        [projetar(x + dx, y + dy), projetar(x, y, ALTURA_DO_APARELHO)],
        CORES.cobalto,
        espessura
      );
    }
    desenharVolume(
      maquete,
      [criarRetangulo(x - 0.6, y - 0.6, x + 0.6, y + 0.6)],
      { base: ALTURA_DO_APARELHO, altura: 1.5, corTopo: "#FFFFFF" }
    );
    if (varredura <= 0 || varredura >= 1) return;
    const alvo = calcularAlcance(varredura * Math.PI * 2 - Math.PI);
    const lente = projetar(x, y, ALTURA_DO_APARELHO + 1);
    const pe = projetar(...alvo);
    const topo = projetar(...alvo, PE_DIREITO);
    maquete.pintarForma([lente, pe, topo], "rgba(255,107,26,.22)");
    contornar([pe, topo], CORES.campo, espessura);
  });
}

/** Uma volta do aparelho registra tudo em pontos, e dos pontos sai o modelo. */
export const laserScanning: CenaCabecalho = {
  duracao: 5.2,
  calcularVista: criarVista({ largura: 56, inclinacao: 0.66, descida: 2.6 }),
  desenhar(maquete, tempo) {
    const varredura = trecho(
      tempo,
      INICIO_DA_VARREDURA,
      FIM_DA_VARREDURA,
      linear
    );
    const modelo = trecho(tempo, 3.5, 4.7);
    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE, SOMBRA_CLARA);
    maquete.pintarChao(criarRetangulo(-19, -12, 19, 12), "#FFFFFF");
    maquete.comOpacidade(1 - modelo * 0.75, () =>
      desenharNuvem(maquete, varredura)
    );
    maquete.comOpacidade(modelo * 0.96, () => desenharModelo(maquete));
    desenharAparelho(maquete, tempo, varredura);
  },
};
