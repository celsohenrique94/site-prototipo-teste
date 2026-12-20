import {
  chegada,
  criarCasa,
  criarSorteio,
  fechar,
  misturarPontos,
  plantarArvores,
  trecho,
  type Poligono,
} from "@/lib/casos-imovel/geometria";
import { CORES, type Maquete } from "@/lib/casos-imovel/maquete";
import type { CenaCabecalho } from "../../cena";
import { calcularEspessuraDaMedicao } from "../../volumes";
import { SOMBRA_CLARA } from "../relevo";

const MEIA_LARGURA = 32;
const MEIA_PROFUNDIDADE = 18;

/** Divisas certas, medidas no campo. */
const FAZENDA: Poligono = [
  [-13, -13],
  [6, -15],
  [13, -4],
  [10, 12],
  [-9, 14],
  [-16, 3],
];
/** As mesmas divisas descritas sem precisão: invadem os dois vizinhos. */
const FAZENDA_IMPRECISA: Poligono = [
  [-17.5, -11],
  [8, -16.4],
  [18.5, -6],
  [13.5, 14],
  [-11, 12],
  [-20, 5],
];
const VIZINHA_ESQUERDA: Poligono = [
  [-30, -15],
  [-13, -13],
  [-16, 3],
  [-9, 14],
  [-29, 15],
];
const VIZINHA_DIREITA: Poligono = [
  [6, -15],
  [30, -16],
  [30, 14],
  [10, 12],
  [13, -4],
];

const casas = [
  criarCasa({ x: -2, y: 5, largura: 7, profundidade: 5, giro: 0.1, altura: 2.8 }),
  criarCasa({ x: 22, y: -8, largura: 6.4, profundidade: 4.6, giro: -0.1, altura: 2.6 }),
  criarCasa({ x: -24, y: 8, largura: 6, profundidade: 4.6, giro: 0.1, altura: 2.6 }),
];

function estaNaPlantacao(x: number, y: number) {
  return (x > -10 && x < 9 && y > -13 && y < 0.6) || (x > 13.5 && y > -1);
}

const arvores = plantarArvores({
  sorte: criarSorteio(12),
  quantidade: 22,
  meiaLargura: MEIA_LARGURA,
  meiaProfundidade: MEIA_PROFUNDIDADE,
  casas,
  ocupado: estaNaPlantacao,
});

/** Linhas de plantio, para o terreno ser lido como rural. */
const PLANTIO: Poligono[] = [
  ...Array.from({ length: 8 }, (_, i): Poligono => {
    const y = -11.4 + i * 1.5;
    return [
      [-9.4, y],
      [i < 5 ? 5 + i * 0.6 : 8, y],
    ];
  }),
  ...Array.from({ length: 8 }, (_, i): Poligono => {
    const y = 0 + i * 1.5;
    return [
      [15, y],
      [28, y],
    ];
  }),
];

function desenharSobreposicao(maquete: Maquete, opacidade: number) {
  const { ctx, noChao, percorrer } = maquete;
  maquete.comOpacidade(opacidade, () => {
    for (const vizinha of [VIZINHA_ESQUERDA, VIZINHA_DIREITA]) {
      ctx.save();
      ctx.beginPath();
      percorrer(noChao(vizinha));
      ctx.closePath();
      ctx.clip();
      maquete.pintarChao(FAZENDA_IMPRECISA, "rgba(255,107,26,.34)");
      ctx.restore();
    }
  });
}

/** Com as divisas medidas, o imóvel deixa de invadir os vizinhos. */
export const georreferenciamento: CenaCabecalho = {
  duracao: 5.8,
  calcularVista: () => ({
    giro: -0.36,
    inclinacao: 0.78,
    largura: 84,
    foco: [0, 0],
    descida: 2.4,
  }),
  desenhar(maquete, tempo) {
    const { ctx, noChao } = maquete;
    const fio = maquete.espessuraDoFio();
    const ajustada = trecho(tempo, 2.8, 3.9);
    const regular = trecho(tempo, 3.9, 4.6);
    const divisa = FAZENDA_IMPRECISA.map((ponto, i) =>
      misturarPontos(ponto, FAZENDA[i], ajustada)
    );

    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE, SOMBRA_CLARA);
    maquete.pintarChao(VIZINHA_ESQUERDA, "#F6F6F3");
    maquete.pintarChao(VIZINHA_DIREITA, "#F6F6F3");
    maquete.pintarChao(FAZENDA, CORES.regular, regular);
    for (const linha of PLANTIO) {
      maquete.contornar(noChao(linha), "#C9D3C3", fio * 2);
    }
    for (const vizinha of [VIZINHA_ESQUERDA, VIZINHA_DIREITA]) {
      maquete.contornar(noChao(fechar(vizinha)), "#9AA3CE", fio);
    }

    desenharSobreposicao(
      maquete,
      trecho(tempo, 0.3, 1) * (1 - trecho(tempo, 2.8, 3.5))
    );
    ctx.save();
    if (ajustada < 1) ctx.setLineDash([fio * 4, fio * 3.4]);
    maquete.contornar(noChao(fechar(divisa)), CORES.cobalto, fio * 2);
    ctx.restore();

    maquete.desenharSombras({ casas, arvores });
    maquete.desenharObjetos({ casas, arvores });

    maquete.comOpacidade(1 - trecho(tempo, 4.2, 4.9), () =>
      maquete.tracar(
        noChao(fechar(FAZENDA), 1.6),
        trecho(tempo, 2.2, 3.4),
        CORES.campo,
        calcularEspessuraDaMedicao(maquete) * 0.9
      )
    );
    FAZENDA.forEach((canto, i) => {
      const inicio = 1.2 + i * 0.22;
      maquete.desenharMarco(
        canto,
        trecho(tempo, inicio, inicio + 0.5, chegada)
      );
    });
    maquete.desenharFicha({
      lote: FAZENDA,
      posicao: [-2, 5],
      base: 4.4,
      chegou: trecho(tempo, 4.4, 5.4, chegada),
      largura: Math.max(40, maquete.camera.escala * 7),
    });
  },
};
