import {
  chegada,
  fechar,
  trecho,
  type Poligono,
} from "@/lib/casos-imovel/geometria";
import {
  CORES,
  FACE_CLARA,
  FACE_ESCURA,
  type RGB,
} from "@/lib/casos-imovel/maquete";
import { misturar } from "@/lib/cena-terreno/matematica";
import type { CenaCabecalho } from "../cena";
import { calcularEspessuraDaMedicao, desenharVolume } from "../volumes";

const COBALTO: RGB = [29, 39, 122];
const PRETO_DO_LOGO: RGB = [11, 13, 20];
const ALTURA = 6.4;

/** Converte os pontos do símbolo da marca (os mesmos de MarcaPrisma) para metros. */
const emMetros = (pontos: [number, number][]): Poligono =>
  pontos.map(([x, y]) => [(x - 162) / 6.1, (y - 129) / 6.1]);

const LETRA = emMetros([
  [12, 62],
  [206, 10],
  [206, 248],
  [12, 204],
]);
const MIOLO_DA_LETRA = emMetros([
  [48, 85],
  [48, 178],
  [148, 200],
  [104, 148],
  [122, 135],
  [170, 176],
  [170, 56],
]);
const PLANO = emMetros([
  [218, 14],
  [272, 34],
  [272, 226],
  [218, 244],
]);
const BARRA = emMetros([
  [284, 42],
  [312, 54],
  [312, 208],
  [284, 220],
]);

const PARTES: { contornos: Poligono[]; cor: RGB; inicio: number }[] = [
  { contornos: [LETRA, MIOLO_DA_LETRA], cor: COBALTO, inicio: 2.5 },
  { contornos: [PLANO], cor: COBALTO, inicio: 2.8 },
  { contornos: [BARRA], cor: PRETO_DO_LOGO, inicio: 3.1 },
];
const MARCOS = [...LETRA, ...PLANO, ...BARRA];

/** Contornos das letras do logo, em pixels da imagem original; o segundo de cada uma é o furo. */
const A: [number, number][][] = [
  [[0, 0], [45, 0], [45, 45], [35, 45], [35, 37], [10, 37], [10, 45], [0, 45]],
  [[10, 10], [35, 10], [35, 27], [10, 27]],
];
const LETRAS_DO_LOGO: [number, number][][][] = [
  // Q
  [
    [[0, 0], [45, 0], [45, 45], [34, 45], [34, 56], [24, 56], [24, 45], [0, 45]],
    [[10, 10], [35, 10], [35, 35], [10, 35]],
  ],
  // U
  [[[0, 0], [10, 0], [10, 35], [35, 35], [35, 0], [45, 0], [45, 45], [0, 45]]],
  A,
  // D
  [[[0, 0], [45, 0], [45, 45], [0, 45], [0, 18], [10, 18], [10, 35], [35, 35], [35, 10], [0, 10]]],
  // R
  [
    [[0, 0], [45, 0], [45, 37], [37, 37], [44, 45], [32, 45], [24, 37], [10, 37], [10, 45], [0, 45]],
    [[10, 10], [35, 10], [35, 27], [10, 27]],
  ],
  A,
  // T
  [[[0, 0], [45, 0], [45, 10], [27, 10], [27, 45], [17, 45], [17, 10], [0, 10]]],
];
const DISTANCIA_ENTRE_LETRAS = 54;

/** Nome da empresa embaixo do símbolo, na mesma proporção do logo. */
export const NOME: Poligono[][] = LETRAS_DO_LOGO.map((contornos, i) =>
  contornos.map((contorno) =>
    emMetros(
      contorno.map(([x, y]) => [
        15.2 + (x + i * DISTANCIA_ENTRE_LETRAS) * 0.796,
        286 + y * 0.796,
      ])
    )
  )
);
const INICIO_DO_NOME = 6.6;

const tingir = (de: RGB, para: RGB, proporcao: number): RGB => [
  Math.round(misturar(de[0], para[0], proporcao)),
  Math.round(misturar(de[1], para[1], proporcao)),
  Math.round(misturar(de[2], para[2], proporcao)),
];
const clarear = ([r, g, b]: RGB): RGB => [r + 60, g + 60, b + 60];

/** Os pontos medidos no chão viram volumes que, vistos de cima, formam a marca; depois, o nome é traçado embaixo. */
export const sobre: CenaCabecalho = {
  duracao: 9.4,
  calcularVista(tempo, compacta) {
    const doAlto = trecho(tempo, 4.6, 7.2);
    return {
      giro: misturar(-0.46, 0, doAlto),
      inclinacao: misturar(0.72, 1.5, doAlto),
      largura: misturar(compacta ? 74 : 90, compacta ? 111 : 126, doAlto),
      foco: [misturar(1, 0, doAlto), misturar(0, 6.7, doAlto)],
      descida: compacta ? 2 : 0,
      // Girar com o mouse deformaria a marca pronta.
      soltura: 1 - doAlto,
    };
  },
  desenhar(maquete, tempo) {
    const { ctx, noChao } = maquete;
    const colorido = trecho(tempo, 5.4, 7);

    maquete.desenharBase(120, 70);

    ctx.beginPath();
    for (const { contornos, inicio } of PARTES) {
      const altura = ALTURA * trecho(tempo, inicio, inicio + 1.2);
      const desvioX = 0.55 * altura;
      const desvioY = -0.28 * altura;
      const [contorno] = contornos;
      contorno.forEach((a, i) => {
        const b = contorno[(i + 1) % contorno.length];
        maquete.percorrer(
          noChao([
            a,
            b,
            [b[0] + desvioX, b[1] + desvioY],
            [a[0] + desvioX, a[1] + desvioY],
          ])
        );
        ctx.closePath();
      });
    }
    ctx.fillStyle = `rgba(29,39,122,${0.14 * (1 - colorido * 0.8)})`;
    ctx.fill("nonzero");

    PARTES.forEach(({ contornos, cor, inicio }, i) => {
      const opacidadeDaLinha = 1 - trecho(tempo, inicio + 0.6, inicio + 1.3);
      maquete.comOpacidade(opacidadeDaLinha, () =>
        contornos.forEach((contorno, n) => {
          const comeco = 0.5 + i * 0.35 + n * 0.5;
          maquete.tracar(
            noChao(fechar(contorno)),
            trecho(tempo, comeco, comeco + 1.4),
            CORES.campo,
            calcularEspessuraDaMedicao(maquete)
          );
        })
      );
      desenharVolume(maquete, contornos, {
        base: 0,
        altura: ALTURA * trecho(tempo, inicio, inicio + 1.2),
        corTopo: `rgb(${tingir(FACE_CLARA, cor, colorido).join(",")})`,
        faceClara: tingir(FACE_CLARA, clarear(cor), colorido),
        faceEscura: tingir(FACE_ESCURA, cor, colorido),
      });
    });

    maquete.comOpacidade(1 - trecho(tempo, 2.9, 3.6), () =>
      MARCOS.forEach((ponto, i) => {
        const comeco = 0.3 + i * 0.13;
        maquete.desenharMarco(
          ponto,
          trecho(tempo, comeco, comeco + 0.45, chegada)
        );
      })
    );

    NOME.forEach((contornos, i) => {
      const comeco = INICIO_DO_NOME + i * 0.2;
      const preenchido = trecho(tempo, comeco + 0.7, comeco + 1.3);
      maquete.comOpacidade(1 - preenchido, () =>
        contornos.forEach((contorno) =>
          maquete.tracar(
            noChao(fechar(contorno)),
            trecho(tempo, comeco, comeco + 0.9),
            CORES.campo,
            calcularEspessuraDaMedicao(maquete)
          )
        )
      );
      maquete.comOpacidade(preenchido, () => {
        ctx.beginPath();
        for (const contorno of contornos) {
          maquete.percorrer(noChao(contorno));
          ctx.closePath();
        }
        ctx.fillStyle = `rgb(${PRETO_DO_LOGO.join(",")})`;
        ctx.fill("evenodd");
      });
    });
  },
};
