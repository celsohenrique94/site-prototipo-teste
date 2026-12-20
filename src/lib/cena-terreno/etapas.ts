/** Trecho da rolagem (0 a 1) em que cada texto da cena fica visível. */
export const LIMITES_FALAS: ReadonlyArray<readonly [number, number]> = [
  [0, 0.09],
  [0.11, 0.385],
  [0.405, 0.575],
  [0.64, 0.815],
  [0.85, 1],
];

/** Ponto da rolagem em que cada etapa do indicador começa. */
export const INICIOS_ETAPAS: readonly number[] = [0, 0.1, 0.395, 0.61, 0.835];

/** Quadro mais representativo de cada etapa, usado quando a pessoa prefere menos movimento. */
const QUADROS_PARADOS: readonly number[] = [0, 0.36, 0.57, 0.81, 1];

const INICIO_FUNDO_CLARO = 0.6075;

export interface EstadoCena {
  falaAtiva: number;
  falasEncerradas: number;
  etapaAtual: number;
  fundoClaro: boolean;
}

/** `falaAtiva` é -1 nos intervalos entre um texto e outro. */
export function calcularEstadoCena(progresso: number): EstadoCena {
  return {
    falaAtiva: LIMITES_FALAS.findIndex(
      ([inicio, fim]) => progresso >= inicio && progresso <= fim
    ),
    falasEncerradas: LIMITES_FALAS.filter(([, fim]) => progresso > fim).length,
    etapaAtual:
      INICIOS_ETAPAS.filter((inicio) => progresso >= inicio).length - 1,
    fundoClaro: progresso > INICIO_FUNDO_CLARO,
  };
}

export function calcularQuadroParado(progresso: number): number {
  const etapa = LIMITES_FALAS.filter(([inicio]) => progresso >= inicio).length;
  return QUADROS_PARADOS[Math.max(0, etapa - 1)];
}
