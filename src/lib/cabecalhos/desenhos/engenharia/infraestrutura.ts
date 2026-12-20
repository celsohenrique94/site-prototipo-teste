import {
  chegada,
  fechar,
  trecho,
  type Arvore,
  type Ponto,
} from "@/lib/casos-imovel/geometria";
import { CORES, type Maquete } from "@/lib/casos-imovel/maquete";
import { misturar } from "@/lib/cena-terreno/matematica";
import type { CenaCabecalho } from "../../cena";
import { criarRetangulo, desenharVolume, elevar } from "../../volumes";
import { criarPecasDeArvores, criarVista, pintarDoFundoParaFrente } from "../pecas";
import { SOMBRA_CLARA } from "../relevo";

const MEIA_LARGURA = 28;
const MEIA_PROFUNDIDADE = 16;
const FUNDO_DA_RUA = -3.6;
const FRENTE_DA_RUA = 4.6;
const VALA: [number, number] = [0.4, 3];
const ALTURA_DO_PAVIMENTO = 0.5;

/**
 * Até onde chega cada equipe no quadro final. Elas não terminam juntas de
 * propósito: assim a rua mostra todas as fases da obra ao mesmo tempo.
 */
const FRENTES = {
  terreno: { inicio: 0.2, fim: 2.4, ate: MEIA_LARGURA },
  vala: { inicio: 0.9, fim: 3.4, ate: 24 },
  tubo: { inicio: 1.5, fim: 4, ate: 15 },
  asfalto: { inicio: 2.3, fim: 4.8, ate: 3 },
} as const;
const calcularFrente = (
  tempo: number,
  { inicio, fim, ate }: (typeof FRENTES)[keyof typeof FRENTES]
) => misturar(-MEIA_LARGURA, ate, trecho(tempo, inicio, fim));

const LOTES = [
  ...[-27, -13.6, -0.2, 13.2].map((x) =>
    criarRetangulo(x, -15, x + 13.4, FUNDO_DA_RUA - 1.8)
  ),
  ...[-27, -13.6, -0.2, 13.2].map((x) =>
    criarRetangulo(x, FRENTE_DA_RUA + 1.8, x + 13.4, 15)
  ),
];
const POSTES: Ponto[] = [-21, -9, 3].map((x) => [x, FUNDO_DA_RUA - 0.9]);
const ALTURA_DO_POSTE = 6.4;
const arvores: Arvore[] = [
  { x: 24, y: -11, raio: 1.6 },
  { x: -22, y: -11.4, raio: 1.7 },
  { x: 6, y: -11.6, raio: 1.5 },
  { x: 20, y: 11, raio: 1.5 },
  { x: -7, y: 11.4, raio: 1.3 },
];

function desenharVala(maquete: Maquete, tempo: number) {
  const { camera, noChao, pintarChao } = maquete;
  const ateAVala = calcularFrente(tempo, FRENTES.vala);
  const ateOTubo = calcularFrente(tempo, FRENTES.tubo);
  const [fundo, frente] = VALA;
  if (ateAVala + MEIA_LARGURA < 0.05) return;
  pintarChao(
    criarRetangulo(-MEIA_LARGURA, fundo, ateAVala, frente),
    "#A79F8D"
  );
  pintarChao(
    criarRetangulo(-MEIA_LARGURA, fundo, ateAVala, fundo + 0.8),
    "#8D8574"
  );
  // A terra tirada da vala fica ao lado até o fechamento.
  pintarChao(
    criarRetangulo(-MEIA_LARGURA, frente + 0.3, ateAVala, frente + 1.3),
    "#CFC6B2"
  );
  if (ateOTubo + MEIA_LARGURA < 1.05) return;
  const eixo = (fundo + frente) / 2 + 0.2;
  const tubo = noChao([
    [-MEIA_LARGURA + 1, eixo],
    [ateOTubo, eixo],
  ]);
  maquete.contornar(tubo, CORES.cobalto, Math.max(4, camera.escala * 1.3));
  maquete.contornar(tubo, "#8B9CF0", Math.max(2.6, camera.escala * 0.95));
}

/** A obra da rua avança em frentes: terra nivelada, vala, rede enterrada, asfalto e postes. */
export const infraestrutura: CenaCabecalho = {
  duracao: 5.6,
  calcularVista: criarVista({ largura: 70, inclinacao: 0.7, descida: 2 }),
  desenhar(maquete, tempo) {
    const { noChao, pintarChao, projetar, contornar } = maquete;
    const fio = maquete.espessuraDoFio();
    const ateOTerreno = calcularFrente(tempo, FRENTES.terreno);
    const ateOAsfalto = calcularFrente(tempo, FRENTES.asfalto);

    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE, SOMBRA_CLARA);
    for (const lote of LOTES) {
      pintarChao(lote, "#F8F8F5");
      contornar(noChao(fechar(lote)), "#9AA3CE", fio);
    }
    pintarChao(
      criarRetangulo(
        -MEIA_LARGURA,
        FUNDO_DA_RUA,
        ateOTerreno,
        FRENTE_DA_RUA
      ),
      CORES.terraBatida
    );
    desenharVala(maquete, tempo);

    if (ateOAsfalto + MEIA_LARGURA > 0.05) {
      desenharVolume(
        maquete,
        [
          criarRetangulo(
            -MEIA_LARGURA,
            FUNDO_DA_RUA,
            ateOAsfalto,
            FRENTE_DA_RUA
          ),
        ],
        {
          base: 0,
          altura: ALTURA_DO_PAVIMENTO,
          corTopo: "#4A5178",
          faceClara: [70, 78, 120],
          faceEscura: [40, 46, 84],
        }
      );
      elevar(maquete, ALTURA_DO_PAVIMENTO, () => {
        for (let x = -26; x + 2.4 < ateOAsfalto - 1; x += 4.6) {
          pintarChao(criarRetangulo(x, 0.3, x + 2.4, 0.7), "#FFFFFF");
        }
      });
    }

    maquete.desenharSombras({ casas: [], arvores });
    pintarDoFundoParaFrente(maquete, [
      ...criarPecasDeArvores(maquete, arvores),
      ...POSTES.map((poste, i) => ({
        ponto: poste,
        desenhar: () => {
          const subiu = trecho(tempo, 3.5 + i * 0.4, 4.1 + i * 0.4, chegada);
          if (!subiu) return;
          const [x, y] = poste;
          const topo = projetar(x, y, ALTURA_DO_POSTE * subiu);
          const espessura = Math.max(1.8, maquete.camera.escala * 0.3);
          contornar([projetar(x, y), topo], "#8F98BF", espessura);
          contornar(
            [topo, projetar(x, y + 2.2, ALTURA_DO_POSTE * subiu)],
            "#8F98BF",
            espessura
          );
        },
      })),
    ]);
  },
};
