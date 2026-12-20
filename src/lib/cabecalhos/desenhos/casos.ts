import { CENAS } from "@/lib/casos-imovel/cenas";
import type { Cena, Maquete } from "@/lib/casos-imovel/maquete";
import { enquadrar } from "@/lib/casos-imovel/motor";
import type { CenaCabecalho } from "../cena";
import { SOMBRA_CLARA } from "./relevo";

/** Tamanhos da caixa de `DesenhoServico` em que a história precisa caber inteira. */
const CAIXAS: [largura: number, altura: number][] = [
  [358, 250],
  [540, 378],
];
/** A folha grande encosta no alto da tela; aqui ela ganha uma folga da borda. */
const FOLGA = 14;
/**
 * A caixa é baixa demais para a folha ficar acima do terreno: a maquete vai para
 * a direita e a folha, para a esquerda. Em partes da largura da vista.
 */
const DESVIO_DA_MAQUETE = 0.165;
const AFASTAMENTO_DA_FOLHA = 0.62;

/** A mesma história de "Qual é o seu caso?", no tamanho e no fundo claro da página do serviço. */
function adaptar(cena: Cena): CenaCabecalho {
  const largura = Math.max(
    ...CAIXAS.map(
      ([larguraDaCaixa, altura]) =>
        larguraDaCaixa / enquadrar(cena, larguraDaCaixa, altura - FOLGA).escala
    )
  );
  return {
    duracao: cena.fins[3],
    calcularVista(tempo) {
      const inclinacao = cena.calcularInclinacao(tempo);
      return {
        giro: cena.giro,
        inclinacao,
        largura,
        foco: [0, 0],
        descida: (cena.alturaReservada * 0.5 - 1) * Math.cos(inclinacao),
      };
    },
    desenhar(maquete, tempo) {
      const { ctx, camera } = maquete;
      const { centroX, centroY } = camera;
      const emFundoClaro: Maquete = {
        ...maquete,
        desenharBase: (meiaLargura, meiaProfundidade) =>
          maquete.desenharBase(meiaLargura, meiaProfundidade, SOMBRA_CLARA),
        desenharDocumento: (opcoes) =>
          maquete.desenharDocumento({
            ...opcoes,
            larguraMinima: 112,
            afastamento: largura * AFASTAMENTO_DA_FOLHA,
          }),
      };
      camera.margem = FOLGA;
      camera.centroY -= FOLGA;
      if (cena.possuiFolha) {
        camera.centroX += largura * DESVIO_DA_MAQUETE * camera.escala;
      }
      ctx.save();
      ctx.translate(0, FOLGA);
      cena.desenhar(emFundoClaro, tempo);
      ctx.restore();
      Object.assign(camera, { centroX, centroY });
    },
  };
}

export const usucapiao = adaptar(CENAS.usucapiao);
export const retificacaoDeArea = adaptar(CENAS["retificacao-de-area"]);
export const desmembramentoEUnificacao = adaptar(
  CENAS["desmembramento-e-unificacao"]
);
export const regularizacaoDaConstrucao = adaptar(
  CENAS["regularizacao-da-construcao"]
);
export const imoveisRurais = adaptar(CENAS["imoveis-rurais"]);
