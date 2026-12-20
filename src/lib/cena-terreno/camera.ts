import { misturar, suavizar } from "./matematica";

interface PosicaoCamera {
  progresso: number;
  alvo: readonly [number, number, number];
  giro: number;
  elevacao: number;
  alturaVisivel: number;
  abertura: number;
}

/** Ângulos em graus. Na planta (elevação 90) a câmera olha o terreno de cima. */
const PERCURSO: readonly PosicaoCamera[] = [
  { progresso: 0, alvo: [0, 5, -4], giro: -34, elevacao: 13, alturaVisivel: 50, abertura: 34 },
  { progresso: 0.32, alvo: [0, 3, -3], giro: -10, elevacao: 27, alturaVisivel: 62, abertura: 34 },
  { progresso: 0.4, alvo: [0, 3, -3], giro: -2, elevacao: 29, alturaVisivel: 62, abertura: 34 },
  { progresso: 0.56, alvo: [1, 2, -4], giro: 20, elevacao: 36, alturaVisivel: 60, abertura: 32 },
  { progresso: 0.7, alvo: [1, 0, -1], giro: 0, elevacao: 90, alturaVisivel: 84, abertura: 10 },
  { progresso: 0.82, alvo: [2, 0, -3], giro: 0, elevacao: 90, alturaVisivel: 72, abertura: 10 },
  { progresso: 0.97, alvo: [3, 5, -5], giro: 30, elevacao: 25, alturaVisivel: 46, abertura: 26 },
  { progresso: 1, alvo: [3, 5, -5], giro: 33, elevacao: 24, alturaVisivel: 45, abertura: 26 },
];

const emRadianos = (graus: number) => (graus * Math.PI) / 180;

export function calcularCamera(
  progresso: number,
  proporcaoTela: number,
  oscilacao: number
) {
  let trecho = 0;
  while (
    trecho < PERCURSO.length - 2 &&
    progresso > PERCURSO[trecho + 1].progresso
  ) {
    trecho++;
  }
  const de = PERCURSO[trecho];
  const para = PERCURSO[trecho + 1];
  const avanco = suavizar(de.progresso, para.progresso, progresso);
  const elevacaoGraus = misturar(de.elevacao, para.elevacao, avanco);
  const giro = emRadianos(misturar(de.giro, para.giro, avanco) + oscilacao);
  const elevacao = emRadianos(elevacaoGraus);
  const abertura = emRadianos(misturar(de.abertura, para.abertura, avanco));

  const telaEmPe = proporcaoTela < 1;
  const recuo = telaEmPe
    ? misturar(1.75, 2.15, suavizar(45, 90, elevacaoGraus))
    : Math.max(1, 1.5 / proporcaoTela);
  const alturaVisivel = misturar(de.alturaVisivel, para.alturaVisivel, avanco);
  const distancia = (alturaVisivel * recuo) / (2 * Math.tan(abertura / 2));

  const direcao = [
    Math.cos(elevacao) * Math.sin(giro),
    Math.sin(elevacao),
    Math.cos(elevacao) * Math.cos(giro),
  ];
  const direita = [Math.cos(giro), 0, -Math.sin(giro)];
  const cima = [
    -Math.sin(elevacao) * Math.sin(giro),
    Math.cos(elevacao),
    -Math.sin(elevacao) * Math.cos(giro),
  ];
  const olho = direcao.map(
    (valor, eixo) =>
      misturar(de.alvo[eixo], para.alvo[eixo], avanco) + valor * distancia
  );
  const comTranslacao = (eixo: number[]) => [
    ...eixo,
    -(eixo[0] * olho[0] + eixo[1] * olho[1] + eixo[2] * olho[2]),
  ];
  const linhaX = comTranslacao(direita);
  const linhaY = comTranslacao(cima);
  const linhaZ = comTranslacao(direcao);

  const foco = 1 / Math.tan(abertura / 2);
  const perto = Math.max(1, distancia - 130);
  const longe = distancia + 220;
  // O texto ocupa a esquerda no computador e o topo no celular: a cena desvia dele.
  const desvioX = telaEmPe ? 0 : 0.4;
  const desvioY = telaEmPe ? -0.28 : 0;

  const matriz = new Float32Array(16);
  for (let coluna = 0; coluna < 4; coluna++) {
    const x = linhaX[coluna];
    const y = linhaY[coluna];
    const z = linhaZ[coluna];
    matriz[coluna * 4] = (foco / proporcaoTela) * x - desvioX * z;
    matriz[coluna * 4 + 1] = foco * y - desvioY * z;
    matriz[coluna * 4 + 2] = ((longe + perto) / (perto - longe)) * z;
    matriz[coluna * 4 + 3] = -z;
  }
  matriz[14] += (2 * longe * perto) / (perto - longe);

  return { matriz, foco };
}
