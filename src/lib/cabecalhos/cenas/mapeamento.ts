import {
  criarCasa,
  criarSorteio,
  fechar,
  misturarPontos,
  plantarArvores,
  trecho,
  type Casa,
  type Ponto,
} from "@/lib/casos-imovel/geometria";
import { CORES, type Maquete } from "@/lib/casos-imovel/maquete";
import { misturar } from "@/lib/cena-terreno/matematica";
import type { CenaCabecalho } from "../cena";
import { calcularEspessuraDaMedicao, criarRetangulo } from "../volumes";

const MEIA_LARGURA = 32;
const MEIA_PROFUNDIDADE = 22;
const ALTURA_DO_VOO = 15;
const INICIO_DO_VOO = 0.3;
const FIM_DO_VOO = 4.2;
const TOTAL_DE_FAIXAS = 5;
const LARGURA_DA_FAIXA = (MEIA_LARGURA * 2) / TOTAL_DE_FAIXAS;
/** Onde o modelo pronto encontra a nuvem de pontos no quadro final. */
const FIM_DO_MODELO = 9;

const CORES_DOS_PONTOS = ["#5C6BC4", "#9EADF5", "#FFFFFF"];

const casas = [
  criarCasa({ x: -18, y: -8, largura: 18, profundidade: 12, giro: 0, altura: 6 }),
  criarCasa({ x: -21, y: 10, largura: 9, profundidade: 8, giro: 0.05, altura: 3.2 }),
  criarCasa({ x: -5, y: 10.4, largura: 9, profundidade: 8, giro: -0.04, altura: 3.2 }),
  criarCasa({ x: 2, y: -10, largura: 9, profundidade: 9, giro: 0, altura: 8 }),
  criarCasa({ x: 18.4, y: -8, largura: 14, profundidade: 11, giro: 0.03, altura: 5 }),
  criarCasa({ x: 19, y: 10.4, largura: 10, profundidade: 8, giro: 0.06, altura: 3.2 }),
];

const arvores = plantarArvores({
  sorte: criarSorteio(33),
  quantidade: 24,
  meiaLargura: MEIA_LARGURA,
  meiaProfundidade: MEIA_PROFUNDIDADE,
  casas,
  ocupado: (_x, y) => Math.abs(y - 2) < 3.4,
});

interface PontoDaNuvem {
  x: number;
  y: number;
  z: number;
  /** Índice em CORES_DOS_PONTOS: quanto mais alto, mais claro. */
  cor: number;
  /** Momento do voo, de 0 a 1, em que o drone passa sobre ele. */
  captura: number;
}

/** O voo vai e volta em faixas, sem deixar buraco. */
function calcularCaptura(x: number, y: number): number {
  const faixa = Math.min(
    TOTAL_DE_FAIXAS - 1,
    Math.max(0, Math.floor((x + MEIA_LARGURA) / LARGURA_DA_FAIXA))
  );
  const avanco = (y + MEIA_PROFUNDIDADE) / (MEIA_PROFUNDIDADE * 2);
  return (faixa + (faixa % 2 ? avanco : 1 - avanco)) / TOTAL_DE_FAIXAS;
}

function calcularPosicaoDoDrone(voo: number): Ponto {
  const faixa = Math.min(TOTAL_DE_FAIXAS - 1, Math.floor(voo * TOTAL_DE_FAIXAS));
  const avanco = voo * TOTAL_DE_FAIXAS - faixa;
  return [
    -MEIA_LARGURA + (faixa + 0.5) * LARGURA_DA_FAIXA,
    misturar(-1, 1, faixa % 2 ? avanco : 1 - avanco) * MEIA_PROFUNDIDADE,
  ];
}

/** Amostra o chão, as faces visíveis das construções e as copas. */
const nuvem: PontoDaNuvem[] = (() => {
  const sorte = criarSorteio(5);
  const pontos: PontoDaNuvem[] = [];
  const somar = (x: number, y: number, z: number, cor: number) =>
    pontos.push({ x, y, z, cor, captura: calcularCaptura(x, y) });

  const estaSobCasa = (x: number, y: number) =>
    casas.some(
      (casa) =>
        Math.abs(casa.x - x) < casa.largura / 2 &&
        Math.abs(casa.y - y) < casa.profundidade / 2
    );
  for (let x = -MEIA_LARGURA + 0.6; x < MEIA_LARGURA; x += 1.15) {
    for (let y = -MEIA_PROFUNDIDADE + 0.6; y < MEIA_PROFUNDIDADE; y += 1.15) {
      const pontoX = x + (sorte() - 0.5) * 0.7;
      const pontoY = y + (sorte() - 0.5) * 0.7;
      if (!estaSobCasa(pontoX, pontoY)) somar(pontoX, pontoY, 0, 0);
    }
  }

  const amostrarCasa = ({ cantos, largura, profundidade, altura }: Casa) => {
    const subida = Math.min(largura, profundidade) * 0.24;
    const [fundoEsquerdo, fundoDireito, frenteDireita, frenteEsquerda] = cantos;
    const noTelhado = (a: number, b: number): Ponto =>
      misturarPontos(
        misturarPontos(fundoEsquerdo, fundoDireito, a),
        misturarPontos(frenteEsquerda, frenteDireita, a),
        b
      );
    const cumeeiraAoLongo = largura >= profundidade;
    for (let i = 0; i < largura * profundidade * 1.6; i++) {
      const [a, b] = [sorte(), sorte()];
      const ateABeirada = 1 - Math.abs((cumeeiraAoLongo ? b : a) * 2 - 1);
      somar(...noTelhado(a, b), altura + subida * ateABeirada, 2);
    }
    for (const [inicio, fim] of [
      [frenteEsquerda, frenteDireita],
      [fundoEsquerdo, frenteEsquerda],
    ]) {
      const comprimento = Math.hypot(fim[0] - inicio[0], fim[1] - inicio[1]);
      for (let i = 0; i < comprimento * altura * 1.3; i++) {
        somar(...misturarPontos(inicio, fim, sorte()), sorte() * altura, 1);
      }
    }
  };
  casas.forEach(amostrarCasa);

  for (const { x, y, raio } of arvores) {
    for (let i = 0; i < 26 * raio; i++) {
      const angulo = sorte() * Math.PI * 2;
      const altura = sorte() * 2 - 1;
      const aba = Math.sqrt(1 - altura * altura) * raio;
      somar(
        x + Math.cos(angulo) * aba,
        y + Math.sin(angulo) * aba,
        raio * (1.7 + altura),
        1
      );
    }
  }
  return pontos;
})();

function desenharNuvem(maquete: Maquete, voo: number, frente: number) {
  const { ctx, camera, projetar } = maquete;
  const lado = Math.max(1.1, camera.escala * 0.2);
  CORES_DOS_PONTOS.forEach((cor, indice) => {
    ctx.fillStyle = cor;
    for (const ponto of nuvem) {
      if (ponto.cor !== indice || ponto.captura > voo || ponto.x < frente) {
        continue;
      }
      const [x, y] = projetar(ponto.x, ponto.y, ponto.z);
      ctx.fillRect(x - lado / 2, y - lado / 2, lado, lado);
    }
  });
}

function desenharDrone(maquete: Maquete, tempo: number, voo: number) {
  const { ctx, camera, projetar, contornar, pintarForma } = maquete;
  const saida = trecho(tempo, FIM_DO_VOO, FIM_DO_VOO + 1);
  const [x, y] = calcularPosicaoDoDrone(voo);
  const z = ALTURA_DO_VOO + saida * 14;
  const surgiu = trecho(tempo, 0, INICIO_DO_VOO + 0.2) * (1 - saida);
  const espessura = calcularEspessuraDaMedicao(maquete);

  maquete.comOpacidade(surgiu * (1 - trecho(saida, 0, 0.2)), () => {
    const esquerda = projetar(x - LARGURA_DA_FAIXA / 2, y);
    const direita = projetar(x + LARGURA_DA_FAIXA / 2, y);
    pintarForma([projetar(x, y, z), esquerda, direita], "rgba(255,107,26,.2)");
    contornar([esquerda, direita], CORES.campo, espessura);
  });

  maquete.comOpacidade(surgiu, () => {
    const helices: Ponto[] = [
      [-2, -1.6],
      [2, -1.6],
      [2, 1.6],
      [-2, 1.6],
    ];
    for (const [helice, oposta] of [
      [helices[0], helices[2]],
      [helices[1], helices[3]],
    ]) {
      contornar(
        [
          projetar(x + helice[0], y + helice[1], z),
          projetar(x + oposta[0], y + oposta[1], z),
        ],
        "#C9D2F5",
        Math.max(1.6, camera.escala * 0.3)
      );
    }
    for (const [heliceX, heliceY] of helices) {
      const [centroX, centroY] = projetar(x + heliceX, y + heliceY, z + 0.4);
      ctx.beginPath();
      ctx.ellipse(
        centroX,
        centroY,
        camera.escala * 1.35,
        camera.escala * 0.8,
        0,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = "rgba(255,255,255,.5)";
      ctx.fill();
    }
    const corpo = criarRetangulo(x - 1, y - 0.75, x + 1, y + 0.75).map(
      ([cantoX, cantoY]) => projetar(cantoX, cantoY, z + 0.2)
    );
    pintarForma(corpo, "#FFFFFF");
    contornar(fechar(corpo), "#FFFFFF", Math.max(1.5, camera.escala * 0.5));
  });
}

/** O drone varre a área, a nuvem de pontos aparece e se firma no modelo. */
export const mapeamento: CenaCabecalho = {
  duracao: 7,
  calcularVista(tempo, compacta) {
    const aproximacao = trecho(tempo, 3.8, 6.6);
    return {
      giro: misturar(-0.5, -0.4, trecho(tempo, 0, 6.8)),
      inclinacao: 0.7,
      largura: misturar(compacta ? 90 : 106, compacta ? 82 : 102, aproximacao),
      foco: [compacta ? 0 : 2, 0],
      descida: misturar(compacta ? 3.6 : 6, 2.4, aproximacao),
    };
  },
  desenhar(maquete, tempo) {
    const voo = Math.min(
      1,
      Math.max(0, (tempo - INICIO_DO_VOO) / (FIM_DO_VOO - INICIO_DO_VOO))
    );
    const frente = misturar(
      -MEIA_LARGURA,
      FIM_DO_MODELO,
      trecho(tempo, 4, 6.6)
    );

    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE);
    maquete.pintarChao(
      criarRetangulo(
        frente,
        -MEIA_PROFUNDIDADE,
        MEIA_LARGURA,
        MEIA_PROFUNDIDADE
      ),
      "#161D52"
    );
    maquete.pintarChao(
      criarRetangulo(-MEIA_LARGURA, -0.6, frente, 4.6),
      CORES.rua
    );

    desenharNuvem(maquete, voo, frente);

    const objetosProntos = {
      casas: casas.filter(({ x, largura }) => x + largura / 2 <= frente),
      arvores: arvores.filter(({ x, raio }) => x + raio <= frente),
    };
    maquete.desenharSombras(objetosProntos);
    maquete.desenharObjetos(objetosProntos);
    desenharDrone(maquete, tempo, voo);
  },
};
