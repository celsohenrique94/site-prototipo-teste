import { misturar } from "@/lib/cena-terreno/matematica";
import {
  calcularArea,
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
import { CORES, type Cena, type Maquete } from "../maquete";

const MEIA_LARGURA = 27;
const MEIA_PROFUNDIDADE = 25;

/** Os dois contornos têm os mesmos cinco vértices, para um virar o outro. */
const registrado: Poligono = [
  [-6, -10],
  [6, -10],
  [6, 4],
  [6, 16],
  [-6, 16],
];
const real: Poligono = [
  [-7.7, -11.4],
  [6.4, -9.7],
  [8.3, 4.4],
  [7.2, 16],
  [-6.9, 16],
];
const divisaDoFundo: Poligono = [[-27, -10.6], real[0], real[1], [27, -10.2]];

export const areaRegistrada = calcularArea(registrado);
export const areaReal = calcularArea(real);

const casas = [
  { x: -0.6, y: 4.4, largura: 8.2, profundidade: 9, giro: 0.03, altura: 3 },
  { x: -17.4, y: 5, largura: 9, profundidade: 8.4, giro: -0.06, altura: 5.4 },
  { x: 17.6, y: 4.6, largura: 8.6, profundidade: 9, giro: 0.08, altura: 3 },
  { x: -19, y: -18, largura: 8.6, profundidade: 7, giro: 0.04, altura: 3 },
  { x: -2.6, y: -18.4, largura: 8.4, profundidade: 6.6, giro: -0.07, altura: 3 },
  { x: 17, y: -18, largura: 9, profundidade: 7, giro: 0.05, altura: 3.1 },
].map(criarCasa);

const muros = [
  ...criarMuro(real[0], real[4]),
  ...criarMuro(real[1], real[2]),
  ...criarMuro(real[2], real[3]),
  ...divisaDoFundo
    .slice(1)
    .flatMap((ponto, i) => criarMuro(divisaDoFundo[i], ponto)),
  ...criarMuro([-11.4, -10.9], [-11.4, -25]),
  ...criarMuro([7.4, -9.8], [7.4, -25]),
];

const arvores = plantarArvores({
  sorte: criarSorteio(5),
  quantidade: 26,
  meiaLargura: MEIA_LARGURA,
  meiaProfundidade: MEIA_PROFUNDIDADE,
  casas,
  ocupado: (x, y) =>
    y > 14 ||
    [-11.4, 7, -7.3].some((divisa) => Math.abs(x - divisa) < 1.8) ||
    Math.abs(y + 10.5) < 2,
});

const medidas = real.map((ponto, i) => {
  const proximo = real[(i + 1) % real.length];
  const centro = calcularCentro(real);
  const meio = misturarPontos(ponto, proximo, 0.5);
  const afastamento = Math.hypot(meio[0] - centro[0], meio[1] - centro[1]);
  const posicao: Ponto = [
    meio[0] + ((meio[0] - centro[0]) / afastamento) * 2.6,
    meio[1] + ((meio[1] - centro[1]) / afastamento) * 2.2,
  ];
  const comprimento = Math.hypot(
    proximo[0] - ponto[0],
    proximo[1] - ponto[1]
  );
  return { posicao, texto: `${formatarNumero(comprimento)} m` };
});

/** Hachura só onde o papel e o terreno não coincidem. */
function desenharDiferenca(maquete: Maquete, opacidade: number) {
  const { ctx, camera, noChao, projetar, comOpacidade } = maquete;
  comOpacidade(opacidade, () => {
    ctx.beginPath();
    for (const contorno of [real, registrado]) {
      maquete.percorrer(noChao(contorno, 1.6));
      ctx.closePath();
    }
    ctx.clip("evenodd");
    const [centroX, centroY] = projetar(0, 0);
    const alcance = camera.escala * 30;
    ctx.fillStyle = "rgba(255,107,26,.2)";
    ctx.fillRect(centroX - alcance, centroY - alcance, alcance * 2, alcance * 2);
    ctx.beginPath();
    const passo = Math.max(5, camera.escala * 0.7);
    for (let d = -alcance * 2; d < alcance * 2; d += passo) {
      ctx.moveTo(centroX + d - alcance, centroY + alcance);
      ctx.lineTo(centroX + d + alcance, centroY - alcance);
    }
    ctx.strokeStyle = CORES.campo;
    ctx.lineWidth = 1.3;
    ctx.stroke();
  });
}

/** O contorno sai do papel, deita no terreno, é corrigido e volta ao papel. */
function desenharMatricula(maquete: Maquete, tempo: number) {
  const { camera, noChao, comOpacidade, contornar } = maquete;
  const corrigido = trecho(tempo, 8, 9.2);
  const desce = trecho(tempo, 4.9, 6.1);
  const volta = trecho(tempo, 9.1, 10.4);

  const documento = maquete.desenharDocumento();
  const { x, y, largura, altura, margem } = documento;
  maquete.escreverTitulo(documento, "Matrícula");
  maquete.escreverRodape(
    documento,
    "Área do terreno",
    `${formatarNumero(misturar(areaRegistrada, areaReal, corrigido))} m²`,
    corrigido > 0.02 ? CORES.cobalto : CORES.tinta
  );

  const atual = registrado.map((ponto, i) =>
    misturarPontos(ponto, real[i], corrigido)
  );
  const noPapel = maquete.reduzir(
    atual,
    [x + margem, y + altura * 0.2, largura - 2 * margem, altura * 0.5],
    real
  );
  const noTerreno = noChao(atual, 1.7);
  const cor = corrigido > 0.5 ? CORES.cobalto : CORES.tinta;
  const espessura = Math.max(1.8, camera.escala * 0.2);
  const desenharContorno = (altitude: number, opacidade: number) =>
    comOpacidade(opacidade, () =>
      contornar(
        fechar(
          noPapel.map((ponto, i) => misturarPontos(ponto, noTerreno[i], altitude))
        ),
        cor,
        espessura
      )
    );

  comOpacidade(0.16 * volta, () =>
    maquete.pintarForma(noPapel, CORES.cobalto)
  );
  desenharContorno(0, desce < 1 ? misturar(1, 0.22, desce) : misturar(0.22, 1, volta));
  if (desce > 0) desenharContorno(desce, 1);
  if (volta > 0 && volta < 1) desenharContorno(1 - volta, 1);
}

/** Medida errada: o contorno da matrícula se ajusta ao terreno real. */
export const cenaRetificacao: Cena = {
  meiaLargura: MEIA_LARGURA,
  meiaProfundidade: MEIA_PROFUNDIDADE,
  giro: -0.36,
  alturaReservada: 15,
  possuiFolha: true,
  inclinacoes: [0.74, 1.12],
  fins: [2, 4.8, 7.4, 10.8],
  calcularInclinacao: (tempo) =>
    misturar(0.74, 1.12, trecho(tempo, 4.9, 6.2) - trecho(tempo, 9, 10.4) * 0.8),
  desenhar(maquete, tempo) {
    const { camera, noChao, projetar, pintarChao, comOpacidade } = maquete;

    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE);
    pintarChao(
      [
        [-MEIA_LARGURA, 18.4],
        [MEIA_LARGURA, 18.4],
        [MEIA_LARGURA, MEIA_PROFUNDIDADE],
        [-MEIA_LARGURA, MEIA_PROFUNDIDADE],
      ],
      CORES.rua
    );
    pintarChao(real, CORES.regular, trecho(tempo, 8.1, 9));
    desenharDiferenca(
      maquete,
      trecho(tempo, 5.9, 6.6) * (1 - trecho(tempo, 7.5, 8.3))
    );
    maquete.desenharSombras({ casas, arvores });
    maquete.desenharObjetos({ casas, arvores, muros });

    comOpacidade(1 - trecho(tempo, 8.2, 9), () => {
      maquete.tracar(
        noChao(fechar(real), 1.6),
        trecho(tempo, 2.4, 4.3),
        CORES.campo,
        Math.max(1.8, camera.escala * 0.2)
      );
      real.forEach((ponto, i) =>
        maquete.desenharMarco(
          ponto,
          trecho(tempo, 2.1 + i * 0.4, 2.6 + i * 0.4, chegada)
        )
      );
    });
    medidas.forEach(({ posicao, texto }, i) =>
      maquete.escreverMedida(
        texto,
        projetar(...posicao, 1.6),
        trecho(tempo, 2.9 + i * 0.34, 3.4 + i * 0.34) *
          (1 - trecho(tempo, 4.9, 5.5))
      )
    );
    desenharMatricula(maquete, tempo);
  },
};
