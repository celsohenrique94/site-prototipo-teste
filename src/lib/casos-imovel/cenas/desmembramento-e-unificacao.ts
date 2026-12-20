import { misturar } from "@/lib/cena-terreno/matematica";
import {
  calcularCentro,
  chegada,
  criarCasa,
  criarMuro,
  criarSorteio,
  fechar,
  formatarNumero,
  misturarPontos,
  plantarArvores,
  trecho,
  type Poligono,
  type Ponto,
} from "../geometria";
import { CORES, type Cena } from "../maquete";

const MEIA_LARGURA = 34;
const MEIA_PROFUNDIDADE = 22;
const FUNDO = -15.5;
const FRENTE = 13;

const criarLote = (esquerda: number, direita: number): Poligono => [
  [esquerda, FUNDO],
  [direita, FUNDO],
  [direita, FRENTE],
  [esquerda, FRENTE],
];

const inteiroADividir = criarLote(-30, -4);
const partesNovas = [criarLote(-30, -17.4), criarLote(-17.4, -4)];
const partesAJuntar = [criarLote(4, 16.8), criarLote(16.8, 30)];
const inteiroNovo = criarLote(4, 30);
const lotesAntigos = [inteiroADividir, ...partesAJuntar];
const lotesNovos = [...partesNovas, inteiroNovo];

const divisaNova: Poligono = [
  [-17.4, FRENTE],
  [-17.4, FUNDO],
];
const divisaAntiga: Poligono = [
  [16.8, FRENTE],
  [16.8, FUNDO],
];
const murosDaDivisaNova = criarMuro(divisaNova[0], divisaNova[1]);
const murosDaDivisaAntiga = criarMuro(divisaAntiga[0], divisaAntiga[1]);
const muros = [
  ...[-30, -4, 4, 30].flatMap((x) => criarMuro([x, FUNDO], [x, FRENTE])),
  ...criarMuro([-30, FUNDO], [-4, FUNDO]),
  ...criarMuro([4, FUNDO], [30, FUNDO]),
  ...murosDaDivisaNova,
  ...murosDaDivisaAntiga,
];

const casas = [
  { x: -23.8, y: 1.6, largura: 7.4, profundidade: 9, giro: 0, altura: 3 },
  { x: 10.4, y: 0.6, largura: 7.6, profundidade: 8.6, giro: 0, altura: 3 },
].map(criarCasa);

const arvores = plantarArvores({
  sorte: criarSorteio(8),
  quantidade: 20,
  meiaLargura: MEIA_LARGURA,
  meiaProfundidade: MEIA_PROFUNDIDADE,
  casas,
  ocupado: (x, y) =>
    y > 8.5 ||
    Math.abs(y - FUNDO) < 2.2 ||
    Math.abs(x) < 6 ||
    [-30, -17.4, 16.8, 30].some((divisa) => Math.abs(x - divisa) < 2.2) ||
    // Deixa livre o meio de cada lote, onde a matrícula pousa.
    Math.hypot(x + 10.7, y + 1) < 4.6 ||
    Math.hypot(x - 23.4, y + 1) < 4.6,
});

const frenteDe = (lote: Poligono) => ({
  posicao: [(lote[0][0] + lote[1][0]) / 2, FRENTE + 0.4] as Ponto,
  texto: `${formatarNumero(lote[1][0] - lote[0][0])} m`,
});

const cantosMedidos = lotesAntigos.flatMap((lote) => lote);

/** Dividir e juntar lado a lado: uma divisa nasce enquanto a outra some. */
export const cenaDesmembramento: Cena = {
  meiaLargura: MEIA_LARGURA,
  meiaProfundidade: MEIA_PROFUNDIDADE,
  giro: -0.34,
  alturaReservada: 12,
  possuiFolha: false,
  inclinacoes: [0.74, 1.12],
  fins: [2, 4.8, 7.8, 10.8],
  calcularInclinacao: (tempo) =>
    misturar(0.74, 1.12, trecho(tempo, 4.8, 6) - trecho(tempo, 7.8, 9.2) * 0.82),
  desenhar(maquete, tempo) {
    const { camera, noChao, projetar, pintarChao, comOpacidade } = maquete;
    const nasce = trecho(tempo, 5.5, 6.7);
    const desfeita = trecho(tempo, 5.5, 6.7);
    const registrado = trecho(tempo, 9.1, 9.9);
    const fio = maquete.espessuraDoFio() * 1.4;

    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE);
    pintarChao(
      [
        [-MEIA_LARGURA, FRENTE + 1.4],
        [MEIA_LARGURA, FRENTE + 1.4],
        [MEIA_LARGURA, MEIA_PROFUNDIDADE],
        [-MEIA_LARGURA, MEIA_PROFUNDIDADE],
      ],
      CORES.rua
    );
    const comMatricula = 1 - trecho(tempo, 4.8, 5.5) + registrado;
    for (const lote of [inteiroADividir, inteiroNovo]) {
      pintarChao(lote, CORES.regular, comMatricula);
      maquete.contornar(noChao(fechar(lote)), CORES.cobalto, fio);
    }
    maquete.tracar(noChao(divisaNova), nasce, CORES.cobalto, fio);
    maquete.tracar(noChao(divisaAntiga), 1 - desfeita, CORES.cobalto, fio);

    maquete.desenharSombras({ casas, arvores });
    maquete.desenharObjetos({ casas, arvores, muros }, (muro) => {
      if (murosDaDivisaNova.includes(muro)) {
        return 1.5 * trecho(tempo, 6.4, 7.3);
      }
      if (murosDaDivisaAntiga.includes(muro)) {
        return 1.5 * (1 - trecho(tempo, 5.1, 6));
      }
      return 1.5;
    });
    const nomes = trecho(tempo, 0.1, 0.7);
    maquete.escreverNoChao("Dividir", [-17, 18.6], 3, nomes);
    maquete.escreverNoChao("Juntar", [17, 18.6], 3, nomes);

    comOpacidade(1 - trecho(tempo, 5, 5.8), () => {
      lotesAntigos.forEach((lote, i) =>
        maquete.tracar(
          noChao(fechar(lote), 1.6),
          trecho(tempo, 2.3 + i * 0.3, 3.8 + i * 0.3),
          CORES.campo,
          Math.max(1.8, camera.escala * 0.2)
        )
      );
      cantosMedidos.forEach((canto, i) =>
        maquete.desenharMarco(
          canto,
          trecho(tempo, 2.1 + i * 0.12, 2.6 + i * 0.12, chegada)
        )
      );
    });
    lotesAntigos.map(frenteDe).forEach(({ posicao, texto }) =>
      maquete.escreverMedida(
        texto,
        projetar(...posicao, 1.6),
        trecho(tempo, 3.4, 4) * (1 - trecho(tempo, 5, 5.5))
      )
    );
    lotesNovos.map(frenteDe).forEach(({ posicao, texto }) =>
      maquete.escreverMedida(
        texto,
        projetar(...posicao, 1.6),
        trecho(tempo, 6.4, 7) * (1 - trecho(tempo, 8, 8.5))
      )
    );

    // Uma matrícula vira duas e duas viram uma: as novas saem de onde as antigas estavam.
    const troca = trecho(tempo, 8, 8.6);
    const anda = trecho(tempo, 8.1, 9.4);
    const centroADividir = calcularCentro(inteiroADividir);
    const centroNovo = calcularCentro(inteiroNovo);
    maquete.desenharFicha({ lote: inteiroADividir, opacidade: 1 - troca });
    partesNovas.forEach((lote) =>
      maquete.desenharFicha({
        lote,
        posicao: misturarPontos(centroADividir, calcularCentro(lote), anda),
        opacidade: troca,
      })
    );
    const juntou = trecho(tempo, 8.9, 9.4);
    partesAJuntar.forEach((lote) =>
      maquete.desenharFicha({
        lote,
        posicao: misturarPontos(calcularCentro(lote), centroNovo, anda),
        opacidade: 1 - juntou,
      })
    );
    maquete.desenharFicha({ lote: inteiroNovo, opacidade: juntou });
  },
};
