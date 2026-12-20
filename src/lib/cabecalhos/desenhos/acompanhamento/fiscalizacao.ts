import {
  chegada,
  fechar,
  trecho,
  type Arvore,
  type Poligono,
} from "@/lib/casos-imovel/geometria";
import { CORES, type Maquete } from "@/lib/casos-imovel/maquete";
import { misturar } from "@/lib/cena-terreno/matematica";
import type { CenaCabecalho } from "../../cena";
import {
  calcularEspessuraDaMedicao,
  criarRetangulo,
  desenharVolume,
} from "../../volumes";
import {
  criarPecasDeArvores,
  criarSombraDePredio,
  criarVista,
  desenharFolhaPresa,
  desenharListaConferida,
  linear,
  pintarDoFundoParaFrente,
  type Retangulo,
} from "../pecas";
import { SOMBRA_CLARA } from "../relevo";

const MEIA_LARGURA = 25;
const MEIA_PROFUNDIDADE = 15;
const ALTURA_DO_ANDAR = 3.7;
const TOTAL_DE_ANDARES = 3;
const JANELAS_POR_ANDAR = 4;
const PREDIO: Retangulo = [-6, -7, 16, 5];
const LARGURA_DA_JANELA = 3;

/** Uma janela fora do alinhamento e outra que não foi feita: qualidade e quantidade. */
const TORTA = { andar: 1, indice: 1, instante: 2.6 };
const FALTANDO = { andar: 0, indice: 3, instante: 4 };

const arvores: Arvore[] = [
  { x: -12, y: -11, raio: 1.8 },
  { x: 21, y: -9, raio: 1.7 },
  { x: 20.6, y: 7, raio: 1.4 },
  { x: -21, y: -10, raio: 1.5 },
];

const instanteDoAndar = (andar: number) =>
  0.7 + (TOTAL_DE_ANDARES - 1 - andar) * 1.3;

function criarJanela(
  maquete: Maquete,
  andar: number,
  indice: number,
  desvio = 0
): Poligono {
  const [x0, , , frente] = PREDIO;
  const x = x0 + 1.2 + indice * 5.5 + desvio * 0.5;
  const z = andar * ALTURA_DO_ANDAR + 1.1 - desvio * 0.8;
  return [
    maquete.projetar(x, frente, z),
    maquete.projetar(x + LARGURA_DA_JANELA, frente, z + desvio * 0.35),
    maquete.projetar(x + LARGURA_DA_JANELA, frente, z + 1.7 + desvio * 0.35),
    maquete.projetar(x, frente, z + 1.7),
  ];
}

function desenharFachada(maquete: Maquete, tempo: number) {
  const fio = maquete.espessuraDoFio();
  for (let andar = 0; andar < TOTAL_DE_ANDARES; andar++) {
    for (let indice = 0; indice < JANELAS_POR_ANDAR; indice++) {
      const estaEm = (alvo: typeof TORTA) =>
        alvo.andar === andar && alvo.indice === indice;
      const desvio = estaEm(TORTA)
        ? 1 - trecho(tempo, TORTA.instante + 0.3, TORTA.instante + 0.9)
        : 0;
      const feita = estaEm(FALTANDO)
        ? trecho(tempo, FALTANDO.instante + 0.3, FALTANDO.instante + 0.8)
        : 1;
      maquete.comOpacidade(feita, () =>
        maquete.pintarForma(
          criarJanela(maquete, andar, indice, desvio),
          "rgba(29,39,122,.36)"
        )
      );
      const alvo = estaEm(TORTA) ? TORTA : estaEm(FALTANDO) ? FALTANDO : null;
      if (!alvo) continue;
      const apontado =
        trecho(tempo, alvo.instante - 0.3, alvo.instante) *
        (1 - trecho(tempo, alvo.instante + 0.9, alvo.instante + 1.3));
      maquete.comOpacidade(apontado, () => {
        maquete.ctx.save();
        maquete.ctx.setLineDash([fio * 2.4, fio * 1.8]);
        maquete.contornar(
          fechar(criarJanela(maquete, andar, indice)),
          CORES.cobalto,
          fio * 2
        );
        maquete.ctx.restore();
      });
    }
  }
  for (let andar = 0; andar < TOTAL_DE_ANDARES; andar++) {
    const [x0, fundo] = PREDIO;
    for (const y of [fundo + 1.6, fundo + 7]) {
      const z = andar * ALTURA_DO_ANDAR + 1.1;
      maquete.pintarForma(
        [
          maquete.projetar(x0, y, z),
          maquete.projetar(x0, y + 3, z),
          maquete.projetar(x0, y + 3, z + 1.7),
          maquete.projetar(x0, y, z + 1.7),
        ],
        "rgba(29,39,122,.2)"
      );
    }
  }
}

/** O fiscal percorre a obra andar por andar: aponta o que está errado e só dá o visto depois do conserto. */
export const fiscalizacao: CenaCabecalho = {
  duracao: 5.6,
  calcularVista: criarVista({ largura: 60, inclinacao: 0.56, descida: 4.6 }),
  desenhar(maquete, tempo) {
    const altura = TOTAL_DE_ANDARES * ALTURA_DO_ANDAR;
    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE, SOMBRA_CLARA);
    maquete.pintarChao(
      criarRetangulo(-MEIA_LARGURA, 10, MEIA_LARGURA, MEIA_PROFUNDIDADE),
      CORES.rua
    );
    maquete.desenharSombras({
      casas: [criarSombraDePredio(PREDIO, altura - 1)],
      arvores,
    });
    pintarDoFundoParaFrente(maquete, [
      ...criarPecasDeArvores(maquete, arvores),
      {
        ponto: [5, -1],
        desenhar: () => {
          desenharVolume(maquete, [criarRetangulo(...PREDIO)], {
            base: 0,
            altura,
            corTopo: "#FFFFFF",
          });
          desenharFachada(maquete, tempo);
        },
      },
    ]);

    for (let andar = 0; andar < TOTAL_DE_ANDARES; andar++) {
      const inicio = instanteDoAndar(andar);
      const [x0, , x1, frente] = PREDIO;
      const z = andar * ALTURA_DO_ANDAR + 1.1;
      maquete.comOpacidade(1 - trecho(tempo, inicio + 1, inicio + 1.4), () =>
        maquete.tracar(
          [
            maquete.projetar(x0, frente, z),
            maquete.projetar(
              misturar(x0, x1, trecho(tempo, inicio, inicio + 0.8, linear)),
              frente,
              z
            ),
          ],
          tempo > inicio ? 1 : 0,
          CORES.campo,
          calcularEspessuraDaMedicao(maquete) * 1.1
        )
      );
    }

    desenharFolhaPresa(
      maquete,
      {
        ponto: [-16.5, 3],
        nivel: 3.4,
        surgiu: trecho(tempo, 0.1, 0.8, chegada),
        largura: 11.4,
        larguraMinima: 62,
      },
      (folha) =>
        desenharListaConferida(
          maquete,
          folha,
          // De cima para baixo, como a vistoria: o visto só sai depois do conserto.
          [1.5, TORTA.instante + 0.9, FALTANDO.instante + 0.8].map((instante) =>
            trecho(tempo, instante, instante + 0.4)
          )
        )
    );
  },
};
