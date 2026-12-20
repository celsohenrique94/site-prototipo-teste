import {
  fechar,
  trecho,
  type Ponto,
} from "@/lib/casos-imovel/geometria";
import { CORES, type RGB } from "@/lib/casos-imovel/maquete";
import { limitar, misturar } from "@/lib/cena-terreno/matematica";
import type { CenaCabecalho } from "../../cena";
import { criarRetangulo } from "../../volumes";
import { criarVista } from "../pecas";
import {
  MEIA_LARGURA,
  MEIA_PROFUNDIDADE,
  desenharBlocoDeTerreno,
  desenharSuperficie,
} from "../relevo";

const PLATO = 2.8;
const PLATAFORMA = criarRetangulo(-12, -8, 12, 8);
const LARGURA_DO_TALUDE = 4.5;

const calcularNatural = (x: number, y: number) =>
  PLATO -
  2.7 * Math.sin((x / MEIA_LARGURA) * Math.PI * 0.5) -
  0.04 * x * Math.cos(y / 4.4);

/** 1 dentro da plataforma, caindo a 0 no fim do talude. */
function calcularAlcance(x: number, y: number) {
  const fora = Math.max(Math.abs(x) - 12, Math.abs(y) - 8, 0);
  const proporcao = limitar(1 - fora / LARGURA_DO_TALUDE);
  return proporcao * proporcao * (3 - 2 * proporcao);
}

const calcularProjeto = (x: number, y: number) =>
  misturar(calcularNatural(x, y), PLATO, calcularAlcance(x, y));

function somarVolumes() {
  const volumes = { corte: 0, aterro: 0 };
  for (let x = -MEIA_LARGURA + 0.5; x < MEIA_LARGURA; x++) {
    for (let y = -MEIA_PROFUNDIDADE + 0.5; y < MEIA_PROFUNDIDADE; y++) {
      const diferenca = calcularNatural(x, y) - calcularProjeto(x, y);
      if (diferenca > 0) volumes.corte += diferenca;
      else volumes.aterro -= diferenca;
    }
  }
  return volumes;
}

export const volumesDoProjeto = somarVolumes();

const TONS_DO_CORTE: { escuro: RGB; claro: RGB } = {
  escuro: [29, 39, 122],
  claro: [120, 134, 214],
};
const TONS_DO_ATERRO: { escuro: RGB; claro: RGB } = {
  escuro: [139, 156, 240],
  claro: [213, 220, 251],
};

const escreverVolume = (nome: string, volume: number) =>
  `${nome} ${Math.round(volume).toLocaleString("pt-BR")} m³`;

/** O que sai do lado alto é o que falta no lado baixo: o terreno se nivela sem sobrar terra. */
export const terraplenagem: CenaCabecalho = {
  duracao: 5.6,
  calcularVista: criarVista({ largura: 58, inclinacao: 0.6, descida: 2 }),
  desenhar(maquete, tempo) {
    const { projetar, noChao } = maquete;
    const nivelado = trecho(tempo, 2.3, 4.2);
    const pintado = trecho(tempo, 1.1, 1.8) * (1 - trecho(tempo, 4.3, 5) * 0.55);
    const altura = (x: number, y: number) =>
      misturar(calcularNatural(x, y), calcularProjeto(x, y), nivelado);
    const naObra = (x: number, y: number) => calcularAlcance(x, y) > 0.02;

    desenharBlocoDeTerreno(maquete, altura);
    maquete.comOpacidade(pintado, () => {
      desenharSuperficie(maquete, {
        altura,
        tons: TONS_DO_CORTE,
        incluir: (x, y) => naObra(x, y) && calcularNatural(x, y) > PLATO,
      });
      desenharSuperficie(maquete, {
        altura,
        tons: TONS_DO_ATERRO,
        incluir: (x, y) => naObra(x, y) && calcularNatural(x, y) <= PLATO,
      });
    });

    maquete.ctx.save();
    if (nivelado < 1) {
      const fio = maquete.espessuraDoFio();
      maquete.ctx.setLineDash([fio * 4, fio * 3]);
    }
    maquete.comOpacidade(trecho(tempo, 0.3, 1), () =>
      maquete.contornar(
        noChao(fechar(PLATAFORMA), PLATO),
        CORES.cobalto,
        maquete.espessuraDoFio() * 2
      )
    );
    maquete.ctx.restore();

    const levada = trecho(tempo, 2.1, 3.1);
    const arco = Array.from({ length: 25 }, (_, i): Ponto => {
      const avanco = i / 24;
      return projetar(
        misturar(-7, 7, avanco),
        0,
        PLATO + 2.4 + Math.sin(avanco * Math.PI) * 3.4
      );
    });
    maquete.comOpacidade(1 - trecho(tempo, 4.1, 4.7), () => {
      const espessura = maquete.espessuraDoFio() * 2;
      maquete.tracar(arco, levada, CORES.cobalto, espessura);
      const [pontaX, pontaY] = arco[24];
      const aba = maquete.camera.escala * 1.2;
      maquete.comOpacidade(trecho(levada, 0.9, 1), () =>
        maquete.contornar(
          [
            [pontaX - aba * 1.1, pontaY - aba * 0.35],
            [pontaX, pontaY],
            [pontaX + aba * 0.25, pontaY - aba * 1.1],
          ],
          CORES.cobalto,
          espessura
        )
      );
    });

    const [corteX, corteY] = projetar(-11, -13, PLATO + 4.4);
    const [aterroX, aterroY] = projetar(12, -13, PLATO + 1.6);
    maquete.escreverMedida(
      escreverVolume("Corte", volumesDoProjeto.corte),
      [corteX, corteY],
      trecho(tempo, 1.3, 1.8)
    );
    maquete.escreverMedida(
      escreverVolume("Aterro", volumesDoProjeto.aterro),
      [aterroX, aterroY],
      trecho(tempo, 1.6, 2.1)
    );
  },
};
