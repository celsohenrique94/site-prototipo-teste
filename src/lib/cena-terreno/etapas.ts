import { misturar } from "./matematica";

/** Trecho da cena (0 a 1) em que cada texto da cena fica visível. */
export const LIMITES_FALAS: ReadonlyArray<readonly [number, number]> = [
  [0, 0.09],
  [0.11, 0.385],
  [0.405, 0.575],
  [0.64, 0.815],
  [0.85, 1],
];

/** Ponto da cena em que cada etapa do indicador começa. */
export const INICIOS_ETAPAS: readonly number[] = [0, 0.1, 0.395, 0.61, 0.835];

/** Quadro mais representativo de cada etapa, onde a cena para quando a pessoa escolhe uma. */
const QUADROS_PARADOS: readonly number[] = [0, 0.36, 0.57, 0.81, 1];

/** Segundo em que a cena chega a cada ponto. O ritmo dá tempo de ler os textos e clareia o fundo sem pressa. */
const ROTEIRO: ReadonlyArray<readonly [segundo: number, progresso: number]> = [
  [0, 0],
  [4, 0.08],
  [9.4, 0.385],
  [13.4, 0.575],
  [16.2, 0.64],
  [19.8, 0.82],
  [23.6, 1],
];

export const DURACAO_CENA = ROTEIRO[ROTEIRO.length - 1][0];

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

export function calcularProgresso(segundo: number): number {
  const proximo = ROTEIRO.findIndex(([fim]) => segundo <= fim);
  if (proximo < 0) return 1;
  if (proximo === 0) return 0;
  const [inicio, de] = ROTEIRO[proximo - 1];
  const [fim, para] = ROTEIRO[proximo];
  return misturar(de, para, (segundo - inicio) / (fim - inicio));
}

/** Segundo em que a cena mostra o quadro parado da etapa. */
export function calcularParada(etapa: number): number {
  const quadro = QUADROS_PARADOS[etapa];
  const proximo = Math.max(
    1,
    ROTEIRO.findIndex(([, progresso]) => quadro <= progresso)
  );
  const [inicio, de] = ROTEIRO[proximo - 1];
  const [fim, para] = ROTEIRO[proximo];
  return misturar(inicio, fim, (quadro - de) / (para - de));
}
