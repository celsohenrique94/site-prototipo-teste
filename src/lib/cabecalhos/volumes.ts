import {
  fechar,
  type Poligono,
  type Ponto,
} from "@/lib/casos-imovel/geometria";
import {
  DIRECAO_LUZ,
  FACE_CLARA,
  FACE_ESCURA,
  type Maquete,
  type RGB,
} from "@/lib/casos-imovel/maquete";
import { limitar, misturar } from "@/lib/cena-terreno/matematica";

interface OpcoesVolume {
  base: number;
  altura: number;
  corTopo: string;
  faceClara?: RGB;
  faceEscura?: RGB;
}

export const criarRetangulo = (
  x0: number,
  y0: number,
  x1: number,
  y1: number
): Poligono => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];

export const criarCirculo = (x: number, y: number, raio: number): Poligono =>
  Array.from({ length: 20 }, (_, i) => {
    const angulo = (i / 20) * Math.PI * 2;
    return [x + Math.cos(angulo) * raio, y + Math.sin(angulo) * raio];
  });

/** Maior para o que está mais perto de quem olha. */
export const calcularProximidade = ({ camera }: Maquete, [x, y]: Ponto) =>
  x * Math.sin(camera.giro) + y * Math.cos(camera.giro);

export const calcularEspessuraDaMedicao = ({ camera }: Maquete) =>
  Math.max(1.8, camera.escala * 0.2);

/** Desenha como se o chão estivesse `altura` metros mais alto. */
export function elevar(maquete: Maquete, altura: number, desenhar: () => void) {
  const { camera } = maquete;
  const centroOriginal = camera.centroY;
  camera.centroY -= altura * Math.cos(camera.inclinacao) * camera.escala;
  desenhar();
  camera.centroY = centroOriginal;
}

/** 1 ou -1, conforme o lado para onde o contorno gira. */
function calcularSentido(contorno: Poligono): number {
  const soma = contorno.reduce((total, [x, y], i) => {
    const [proximoX, proximoY] = contorno[(i + 1) % contorno.length];
    return total + x * proximoY - proximoX * y;
  }, 0);
  return Math.sign(soma);
}

/**
 * Bloco de paredes retas com qualquer contorno. O primeiro contorno é o de fora;
 * os outros são furos.
 */
export function desenharVolume(
  maquete: Maquete,
  contornos: Poligono[],
  opcoes: OpcoesVolume
) {
  const {
    base,
    altura,
    corTopo,
    faceClara = FACE_CLARA,
    faceEscura = FACE_ESCURA,
  } = opcoes;
  if (altura < 0.02) return;
  const topo = base + altura;
  const { ctx, projetar } = maquete;

  const paredes = contornos
    .flatMap((contorno, indice) => {
      const sentido = calcularSentido(contorno) * (indice ? -1 : 1);
      return contorno.map((inicio, i) => {
        const fim = contorno[(i + 1) % contorno.length];
        const comprimento = Math.hypot(fim[0] - inicio[0], fim[1] - inicio[1]);
        const normal: Ponto = [
          (sentido * (fim[1] - inicio[1])) / comprimento,
          (-sentido * (fim[0] - inicio[0])) / comprimento,
        ];
        const meio: Ponto = [
          (inicio[0] + fim[0]) / 2,
          (inicio[1] + fim[1]) / 2,
        ];
        return { inicio, fim, normal, meio };
      });
    })
    .filter(({ normal }) => calcularProximidade(maquete, normal) > 0.001)
    .sort(
      (a, b) =>
        calcularProximidade(maquete, a.meio) -
        calcularProximidade(maquete, b.meio)
    );

  for (const { inicio, fim, normal } of paredes) {
    const luz = limitar(normal[0] * DIRECAO_LUZ[0] + normal[1] * DIRECAO_LUZ[1]);
    const brilho = limitar(0.2 + luz * 0.9);
    const canais = faceEscura.map((canal, i) =>
      Math.round(misturar(canal, faceClara[i], brilho))
    );
    const cor = `rgb(${canais.join(",")})`;
    const face = [
      projetar(...inicio, base),
      projetar(...fim, base),
      projetar(...fim, topo),
      projetar(...inicio, topo),
    ];
    maquete.pintarForma(face, cor);
    // O contorno da mesma cor esconde a fresta entre as faces.
    maquete.contornar(fechar(face), cor, 0.6);
  }

  ctx.beginPath();
  for (const contorno of contornos) {
    maquete.percorrer(maquete.noChao(contorno, topo));
    ctx.closePath();
  }
  ctx.fillStyle = ctx.strokeStyle = corTopo;
  ctx.lineWidth = 0.6;
  ctx.fill("evenodd");
  ctx.stroke();
}
