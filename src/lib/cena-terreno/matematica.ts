export const limitar = (valor: number) => Math.min(1, Math.max(0, valor));

export const misturar = (inicio: number, fim: number, proporcao: number) =>
  inicio + (fim - inicio) * proporcao;

export function suavizar(inicio: number, fim: number, valor: number): number {
  const proporcao = limitar((valor - inicio) / (fim - inicio));
  return proporcao * proporcao * (3 - 2 * proporcao);
}

/** Sorteio com semente fixa: o terreno precisa sair igual em toda visita. */
export function criarSorteio(semente: number): () => number {
  let estado = semente;
  return () => {
    estado = (estado * 1664525 + 1013904223) >>> 0;
    return estado / 4294967296;
  };
}
