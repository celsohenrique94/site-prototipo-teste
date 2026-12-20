import {
  criarCasa,
  criarSorteio,
  fechar,
  plantarArvores,
  trecho,
  type Poligono,
  type Ponto,
} from "@/lib/casos-imovel/geometria";
import { CORES, type Maquete } from "@/lib/casos-imovel/maquete";
import { limitar, misturar } from "@/lib/cena-terreno/matematica";
import type { CenaCabecalho } from "../../cena";
import {
  calcularEspessuraDaMedicao,
  criarCirculo,
  criarRetangulo,
} from "../../volumes";
import { criarVista, linear } from "../pecas";
import { SOMBRA_CLARA } from "../relevo";

const MEIA_LARGURA = 26;
const MEIA_PROFUNDIDADE = 16;
const COLUNAS = 4;
const FAIXAS = 3;
const TOTAL_DE_FOTOS = COLUNAS * FAIXAS;
const INICIO_DO_VOO = 0.4;
const FIM_DO_VOO = 3.7;
const ALTURA_DO_VOO = 11;

const casas = [
  criarCasa({ x: -17, y: -9, largura: 10, profundidade: 7, giro: 0.06, altura: 3.2 }),
  criarCasa({ x: -2, y: -8.6, largura: 8, profundidade: 7, giro: -0.04, altura: 3 }),
  criarCasa({ x: 16, y: 10.4, largura: 11, profundidade: 6, giro: 0.03, altura: 4 }),
  criarCasa({ x: -4, y: 10.6, largura: 8, profundidade: 6, giro: 0.05, altura: 3 }),
];
const LAVOURA = criarRetangulo(6, -15, 25, -2);
const LAGO = criarCirculo(-18, 10.4, 3.6);
const arvores = plantarArvores({
  sorte: criarSorteio(6),
  quantidade: 16,
  meiaLargura: MEIA_LARGURA,
  meiaProfundidade: MEIA_PROFUNDIDADE,
  casas,
  ocupado: (x, y) =>
    (y > -1.4 && y < 6.4) ||
    (x > 4 && y < 0) ||
    Math.hypot(x + 18, y - 10.4) < 6,
});

/** O voo vai e volta: as faixas pares andam para a direita, as ímpares para a esquerda. */
const fotos = Array.from({ length: TOTAL_DE_FOTOS }, (_, i) => {
  const faixa = Math.floor(i / COLUNAS);
  const coluna = faixa % 2 ? COLUNAS - 1 - (i % COLUNAS) : i % COLUNAS;
  const largura = (MEIA_LARGURA * 2) / COLUNAS;
  const profundidade = (MEIA_PROFUNDIDADE * 2) / FAIXAS;
  const x = -MEIA_LARGURA + coluna * largura;
  const y = -MEIA_PROFUNDIDADE + faixa * profundidade;
  return {
    area: criarRetangulo(x, y, x + largura, y + profundidade),
    centro: [x + largura / 2, y + profundidade / 2] as Ponto,
    instante:
      INICIO_DO_VOO + ((i + 0.5) / TOTAL_DE_FOTOS) * (FIM_DO_VOO - INICIO_DO_VOO),
  };
});

/** O terreno visto de cima, chapado como uma fotografia. */
function pintarFoto(maquete: Maquete) {
  const { pintarChao, noChao, contornar } = maquete;
  const fio = maquete.espessuraDoFio();
  pintarChao(
    criarRetangulo(
      -MEIA_LARGURA,
      -MEIA_PROFUNDIDADE,
      MEIA_LARGURA,
      MEIA_PROFUNDIDADE
    ),
    "#E0E8DB"
  );
  pintarChao(LAVOURA, "#CBD8C2");
  for (let y = -13.8; y < -2.4; y += 1.5) {
    const linha: Poligono = [
      [7, y],
      [24, y],
    ];
    contornar(noChao(linha), "#B4C4A9", fio * 1.6);
  }
  pintarChao(LAGO, "#B9C6F5");
  pintarChao(
    criarRetangulo(-MEIA_LARGURA, 0, MEIA_LARGURA, 5),
    "#F6F6F3"
  );
  for (const { x, y, raio } of arvores) {
    pintarChao(criarCirculo(x, y, raio), "#A3B39A");
  }
  for (const { cantos } of casas) {
    const [a, b, c, d] = cantos;
    const meioEsquerdo: Ponto = [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2];
    const meioDireito: Ponto = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2];
    pintarChao([a, b, meioDireito, meioEsquerdo], "#C4CAE0");
    pintarChao([meioEsquerdo, meioDireito, c, d], "#FFFFFF");
  }
}

function recortar(maquete: Maquete, areas: Poligono[], desenhar: () => void) {
  const { ctx } = maquete;
  if (!areas.length) return;
  ctx.save();
  ctx.beginPath();
  for (const area of areas) {
    maquete.percorrer(maquete.noChao(area));
    ctx.closePath();
  }
  ctx.clip();
  desenhar();
  ctx.restore();
}

function calcularPosicao(tempo: number): Ponto {
  const voo =
    limitar((tempo - INICIO_DO_VOO) / (FIM_DO_VOO - INICIO_DO_VOO)) * FAIXAS;
  const faixa = Math.min(FAIXAS - 1, Math.floor(voo));
  const avanco = voo - faixa;
  return [
    misturar(-1, 1, faixa % 2 ? 1 - avanco : avanco) * MEIA_LARGURA,
    -MEIA_PROFUNDIDADE + ((faixa + 0.5) * MEIA_PROFUNDIDADE * 2) / FAIXAS,
  ];
}

function desenharDrone(maquete: Maquete, [x, y]: Ponto, z: number) {
  const { ctx, camera, projetar, contornar } = maquete;
  const helices: Ponto[] = [
    [-1.8, -1.5],
    [1.8, 1.5],
    [1.8, -1.5],
    [-1.8, 1.5],
  ];
  const naTela = helices.map(([dx, dy]) => projetar(x + dx, y + dy, z));
  const braco = Math.max(1.8, camera.escala * 0.32);
  contornar([naTela[0], naTela[1]], CORES.cobalto, braco);
  contornar([naTela[2], naTela[3]], CORES.cobalto, braco);
  for (const ponta of naTela) {
    ctx.beginPath();
    ctx.ellipse(
      ...ponta,
      camera.escala * 1.3,
      camera.escala * 0.75,
      0,
      0,
      Math.PI * 2
    );
    ctx.fillStyle = "rgba(29,39,122,.22)";
    ctx.fill();
  }
  const corpo = maquete.noChao(
    criarRetangulo(x - 0.9, y - 0.7, x + 0.9, y + 0.7),
    z + 0.2
  );
  maquete.pintarForma(corpo, CORES.cobalto);
  contornar(fechar(corpo), CORES.cobalto, Math.max(1.5, camera.escala * 0.4));
}

/** Foto a foto, o drone monta a imagem do terreno; dela se levanta o modelo. */
export const vooDeDrone: CenaCabecalho = {
  duracao: 5.6,
  calcularVista: criarVista({ largura: 68, inclinacao: 0.74, descida: 2 }),
  desenhar(maquete, tempo) {
    const { projetar } = maquete;
    const modelo = trecho(tempo, 4, 5.3);

    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE, SOMBRA_CLARA);
    maquete.pintarChao(
      criarRetangulo(
        -MEIA_LARGURA,
        -MEIA_PROFUNDIDADE,
        MEIA_LARGURA,
        MEIA_PROFUNDIDADE
      ),
      "#FFFFFF"
    );
    // As fotos prontas entram num recorte só, para não sobrar emenda entre elas.
    const prontas = fotos.filter(({ instante }) => tempo >= instante + 0.3);
    recortar(
      maquete,
      prontas.map(({ area }) => area),
      () => pintarFoto(maquete)
    );
    for (const { area, instante } of fotos) {
      const revelada = trecho(tempo, instante, instante + 0.3, linear);
      if (revelada > 0 && revelada < 1) {
        maquete.comOpacidade(revelada, () =>
          recortar(maquete, [area], () => pintarFoto(maquete))
        );
      }
      maquete.comOpacidade(
        revelada ? 1 - trecho(tempo, instante, instante + 0.8) : 0,
        () =>
          maquete.contornar(
            maquete.noChao(fechar(area)),
            CORES.campo,
            calcularEspessuraDaMedicao(maquete)
          )
      );
    }

    if (modelo) {
      const erguidas = casas.map((casa) => ({
        ...casa,
        altura: casa.altura * modelo,
      }));
      const crescidas = arvores.map((arvore) => ({
        ...arvore,
        raio: arvore.raio * modelo,
      }));
      maquete.comOpacidade(modelo, () => {
        maquete.desenharSombras({ casas: erguidas, arvores: crescidas });
        maquete.desenharObjetos({ casas: erguidas, arvores: crescidas });
      });
    }

    const saida = trecho(tempo, FIM_DO_VOO, FIM_DO_VOO + 0.9);
    maquete.comOpacidade(trecho(tempo, 0, 0.4) * (1 - saida), () => {
      const posicao = calcularPosicao(tempo);
      const altura = ALTURA_DO_VOO + saida * 10;
      const meia = MEIA_LARGURA / COLUNAS;
      const fundo = MEIA_PROFUNDIDADE / FAIXAS;
      const centro = projetar(...posicao, altura);
      maquete.comOpacidade(1 - saida, () =>
        [
          [-1, 1],
          [1, 1],
          [1, -1],
          [-1, -1],
        ].forEach(([ladoX, ladoY], i, cantos) => {
          const [outroX, outroY] = cantos[(i + 1) % 4];
          const dentro = (valor: number) =>
            Math.max(-MEIA_LARGURA, Math.min(MEIA_LARGURA, valor));
          maquete.pintarForma(
            [
              centro,
              projetar(
                dentro(posicao[0] + ladoX * meia),
                posicao[1] + ladoY * fundo
              ),
              projetar(
                dentro(posicao[0] + outroX * meia),
                posicao[1] + outroY * fundo
              ),
            ],
            "rgba(255,107,26,.08)"
          );
        })
      );
      desenharDrone(maquete, posicao, altura);
    });
  },
};
