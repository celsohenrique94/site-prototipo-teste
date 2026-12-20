import {
  chegada,
  criarCasa,
  criarSorteio,
  fechar,
  plantarArvores,
  trecho,
} from "@/lib/casos-imovel/geometria";
import {
  CORES,
  FACE_CLARA,
  FACE_ESCURA,
  type Maquete,
  type RGB,
} from "@/lib/casos-imovel/maquete";
import { misturar } from "@/lib/cena-terreno/matematica";
import type { CenaCabecalho } from "../cena";
import { criarRetangulo, desenharVolume } from "../volumes";

const MEIA_LARGURA = 32;
const MEIA_PROFUNDIDADE = 20;
const TOTAL_DE_ANDARES = 3;
const ALTURA_DO_ANDAR = 4;
const LARGURA_DA_UNIDADE = 10;
const FUNDO = -7;
const FRENTE = 6;
const VAO_ENTRE_ANDARES = 6.4;
const VAO_ENTRE_UNIDADES = 2.6;

const LOTE = criarRetangulo(-24, -15, 24, 14);
const COBALTO_CLARO: RGB = [195, 205, 247];

const arvores = plantarArvores({
  sorte: criarSorteio(5),
  quantidade: 22,
  meiaLargura: MEIA_LARGURA,
  meiaProfundidade: MEIA_PROFUNDIDADE,
  casas: [],
  ocupado: (x, y) => (Math.abs(x) < 17 && y > -11 && y < 10) || y > 14,
});

const tingir = (de: RGB, proporcao: number): RGB => [
  Math.round(misturar(de[0], COBALTO_CLARO[0], proporcao)),
  Math.round(misturar(de[1], COBALTO_CLARO[1], proporcao)),
  Math.round(misturar(de[2], COBALTO_CLARO[2], proporcao)),
];

interface Unidade {
  andar: number;
  /** 1 para a direita, -1 para a esquerda. */
  lado: number;
}

/** De baixo para cima e, em cada andar, da mais longe para a mais perto. */
const UNIDADES: Unidade[] = Array.from(
  { length: TOTAL_DE_ANDARES },
  (_, andar) => [1, -1].map((lado) => ({ andar, lado }))
).flat();

function posicionar({ andar, lado }: Unidade, tempo: number) {
  const aberto = trecho(tempo, 2.4, 4);
  const dentro = (VAO_ENTRE_UNIDADES / 2) * aberto * lado;
  const fora = dentro + LARGURA_DA_UNIDADE * lado;
  return {
    fora,
    base: andar * (ALTURA_DO_ANDAR + VAO_ENTRE_ANDARES * aberto),
    planta: criarRetangulo(
      Math.min(dentro, fora),
      FUNDO,
      Math.max(dentro, fora),
      FRENTE
    ),
    inicioDoRegistro: 4.1 + (andar * 2 + (lado < 0 ? 0 : 1)) * 0.3,
  };
}

function desenharUnidade(maquete: Maquete, unidade: Unidade, tempo: number) {
  const { projetar, pintarForma } = maquete;
  const inicio = 0.2 + unidade.andar * 0.45;
  const subida = trecho(tempo, inicio, inicio + 0.7);
  if (!subida) return;
  const { base, planta, inicioDoRegistro } = posicionar(unidade, tempo);
  const registrada = trecho(tempo, inicioDoRegistro, inicioDoRegistro + 0.5);

  desenharVolume(maquete, [planta], {
    base,
    altura: ALTURA_DO_ANDAR * subida - 0.15,
    corTopo: `rgb(${tingir(FACE_CLARA, registrada).join(",")})`,
    faceClara: tingir(FACE_CLARA, registrada * 0.8),
    faceEscura: tingir(FACE_ESCURA, registrada * 0.25),
  });

  if (subida === 1) {
    const [[esquerda]] = planta;
    for (const x of [esquerda + 1.2, esquerda + 5.6]) {
      pintarForma(
        [
          projetar(x, FRENTE, base + 1),
          projetar(x + 3.2, FRENTE, base + 1),
          projetar(x + 3.2, FRENTE, base + 2.9),
          projetar(x, FRENTE, base + 2.9),
        ],
        "rgba(29,39,122,.34)"
      );
    }
  }
}

function desenharMatricula(maquete: Maquete, unidade: Unidade, tempo: number) {
  const { projetar, camera } = maquete;
  const { fora, base, planta, inicioDoRegistro } = posicionar(unidade, tempo);
  const chegou = trecho(
    tempo,
    inicioDoRegistro + 0.1,
    inicioDoRegistro + 0.7,
    chegada
  );
  maquete.comOpacidade(chegou, () => {
    const largura = Math.max(22, camera.escala * 5);
    const meio = (FUNDO + FRENTE) / 2;
    const parede = projetar(fora, meio, base + ALTURA_DO_ANDAR / 2);
    const distancia = camera.escala * 5 * chegou * unidade.lado;
    const ponta = parede[0] + distancia;
    // Azul médio: a linha passa tanto sobre o chão claro quanto sobre o fundo escuro.
    maquete.contornar([parede, [ponta, parede[1]]], "#7D8EE8", 1.6);
    maquete.pintarFicha(
      ponta - (unidade.lado < 0 ? largura : 0),
      parede[1] - largura * 0.66,
      largura,
      planta
    );
  });
}

/** O prédio se abre em unidades, e cada uma ganha a própria matrícula. */
export const incorporacao: CenaCabecalho = {
  duracao: 6.8,
  calcularVista(tempo, compacta) {
    const aberto = trecho(tempo, 2.4, 4.2);
    return {
      giro: misturar(-0.5, -0.38, aberto),
      inclinacao: misturar(0.7, 0.6, aberto),
      largura: misturar(compacta ? 86 : 98, compacta ? 100 : 110, aberto),
      foco: [0, 0],
      descida: misturar(4, 11.5, aberto),
    };
  },
  desenhar(maquete, tempo) {
    const { noChao } = maquete;
    const erguido = trecho(tempo, 0.3, 2);

    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE);
    maquete.pintarChao(
      criarRetangulo(-MEIA_LARGURA, 14.5, MEIA_LARGURA, MEIA_PROFUNDIDADE),
      CORES.rua
    );
    maquete.pintarChao(LOTE, CORES.verde);
    maquete.contornar(
      noChao(fechar(LOTE)),
      CORES.cobalto,
      maquete.espessuraDoFio() * 1.35
    );

    const sombraDoPredio = criarCasa({
      x: 0,
      y: (FUNDO + FRENTE) / 2,
      largura: LARGURA_DA_UNIDADE * 2,
      profundidade: FRENTE - FUNDO,
      giro: 0,
      altura: TOTAL_DE_ANDARES * ALTURA_DO_ANDAR * erguido - 1,
    });
    maquete.desenharSombras({
      casas: erguido ? [sombraDoPredio] : [],
      arvores,
    });

    maquete.desenharObjetos({
      casas: [],
      arvores: arvores.filter(({ y }) => y < 0),
    });
    for (const unidade of UNIDADES) desenharUnidade(maquete, unidade, tempo);
    maquete.desenharObjetos({
      casas: [],
      arvores: arvores.filter(({ y }) => y >= 0),
    });
    for (const unidade of UNIDADES) desenharMatricula(maquete, unidade, tempo);
  },
};
