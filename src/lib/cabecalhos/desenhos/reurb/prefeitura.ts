import type { Maquete } from "@/lib/casos-imovel/maquete";
import { criarRetangulo, desenharVolume } from "../../volumes";
import type { Retangulo } from "../pecas";

const DEGRAU = 0.6;
const CORPO = 4.4;
const COBERTURA = 0.8;
export const ALTURA_DA_PREFEITURA = DEGRAU + CORPO + COBERTURA;

/** Prédio público: degrau, vãos altos entre as colunas e cobertura reta. */
export function desenharPrefeitura(
  maquete: Maquete,
  [x0, y0, x1, y1]: Retangulo
) {
  const bloco = (folga: number, base: number, altura: number) =>
    desenharVolume(
      maquete,
      [criarRetangulo(x0 - folga, y0 - folga, x1 + folga, y1 + folga)],
      { base, altura, corTopo: "#FFFFFF" }
    );
  bloco(1, 0, DEGRAU);
  bloco(0, DEGRAU, CORPO);

  const { projetar, pintarForma } = maquete;
  const pintarVaos = (
    inicio: number,
    fim: number,
    cor: string,
    ponto: (ao: number, z: number) => [number, number]
  ) => {
    const total = Math.round((fim - inicio) / 2);
    const passo = (fim - inicio) / total;
    for (let i = 0; i < total; i++) {
      const de = inicio + passo * (i + 0.22);
      const ate = inicio + passo * (i + 0.78);
      pintarForma(
        [
          ponto(de, DEGRAU),
          ponto(ate, DEGRAU),
          ponto(ate, DEGRAU + CORPO * 0.82),
          ponto(de, DEGRAU + CORPO * 0.82),
        ],
        cor
      );
    }
  };
  pintarVaos(x0, x1, "rgba(29,39,122,.36)", (x, z) => projetar(x, y1, z));
  pintarVaos(y0, y1, "rgba(29,39,122,.2)", (y, z) => projetar(x0, y, z));

  bloco(0.7, DEGRAU + CORPO, COBERTURA);
}
