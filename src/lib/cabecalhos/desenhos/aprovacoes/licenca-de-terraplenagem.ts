import { chegada, trecho } from "@/lib/casos-imovel/geometria";
import type { RGB } from "@/lib/casos-imovel/maquete";
import { limitar, misturar } from "@/lib/cena-terreno/matematica";
import type { CenaCabecalho } from "../../cena";
import { criarRetangulo, elevar } from "../../volumes";
import {
  criarVista,
  desenharCaminhao,
  desenharFolhaPresa,
  desenharLinhasDeTexto,
  desenharSelo,
} from "../pecas";
import {
  MEIA_LARGURA,
  TONS_DO_TERRENO,
  desenharBlocoDeTerreno,
  desenharSuperficie,
  type Tons,
} from "../relevo";

const CHAO = 1;
const ALTURA_DO_MONTE = 5.2;
const ORIGEM = { x: -10.5, y: -3 };
const DESTINO = { x: 11, y: -3 };
const INICIO_DO_TRANSPORTE = 1.8;
const INTERVALO = 0.75;
const DURACAO_DA_VIAGEM = 1.5;
const TOTAL_DE_VIAGENS = 3;

const calcularMonte = (
  { x: centroX, y: centroY }: typeof ORIGEM,
  x: number,
  y: number
) =>
  ALTURA_DO_MONTE *
  Math.exp(-(((x - centroX) / 5.2) ** 2) - ((y - centroY) / 4.6) ** 2);

const TERRA: Tons = { escuro: [104, 122, 208], claro: [206, 214, 250] };

/** O chão vai ganhando a cor da terra conforme o monte sobe. */
function calcularTons(alturaDoMonte: number): Tons {
  const proporcao = limitar(alturaDoMonte / 1.6);
  const entre = (de: RGB, ate: RGB): RGB => [
    misturar(de[0], ate[0], proporcao),
    misturar(de[1], ate[1], proporcao),
    misturar(de[2], ate[2], proporcao),
  ];
  return {
    escuro: entre(TONS_DO_TERRENO.escuro, TERRA.escuro),
    claro: entre(TONS_DO_TERRENO.claro, TERRA.claro),
  };
}

/** Com a licença, a terra que sobra sai do terreno e vai para o destino definido. */
export const licencaDeTerraplenagem: CenaCabecalho = {
  duracao: 5.6,
  calcularVista: criarVista({ largura: 58, inclinacao: 0.6, descida: 3.6 }),
  desenhar(maquete, tempo) {
    const viagens = Array.from({ length: TOTAL_DE_VIAGENS }, (_, i) => {
      const inicio = INICIO_DO_TRANSPORTE + i * INTERVALO;
      return {
        saiu: trecho(tempo, inicio - 0.3, inicio + 0.3),
        andamento: trecho(tempo, inicio, inicio + DURACAO_DA_VIAGEM),
        chegou: trecho(
          tempo,
          inicio + DURACAO_DA_VIAGEM - 0.3,
          inicio + DURACAO_DA_VIAGEM + 0.3
        ),
      };
    });
    const media = (valores: number[]) =>
      valores.reduce((soma, valor) => soma + valor, 0) / valores.length;
    const retirada = media(viagens.map(({ saiu }) => saiu));
    const entregue = media(viagens.map(({ chegou }) => chegou));

    const altura = (x: number, y: number) =>
      CHAO +
      calcularMonte(ORIGEM, x, y) * (1 - retirada) +
      calcularMonte(DESTINO, x, y) * entregue;

    desenharBlocoDeTerreno(maquete, altura);
    desenharSuperficie(maquete, {
      altura,
      tons: (x, y) => calcularTons(altura(x, y) - CHAO),
    });

    maquete.pintarForma(
      maquete.noChao(
        criarRetangulo(-MEIA_LARGURA, 7.6, MEIA_LARGURA, 12.4),
        CHAO
      ),
      "#DDE1EE"
    );
    elevar(maquete, CHAO, () => {
      // O que está mais à direita fica mais longe de quem olha, então é pintado antes.
      for (const { andamento } of viagens) {
        const visivel =
          trecho(andamento, 0, 0.12) * (1 - trecho(andamento, 0.88, 1));
        maquete.comOpacidade(visivel, () =>
          desenharCaminhao(maquete, misturar(-14, 14, andamento), 10)
        );
      }
    });

    desenharFolhaPresa(
      maquete,
      {
        ponto: [0, -5],
        pe: CHAO,
        nivel: 7.4,
        surgiu: trecho(tempo, 0.2, 0.9, chegada),
        largura: 8.6,
        larguraMinima: 46,
      },
      (folha) => {
        desenharLinhasDeTexto(maquete, folha, [0.18, 0.3, 0.42]);
        desenharSelo(
          maquete,
          [folha.x + folha.largura / 2, folha.y + folha.altura * 0.71],
          folha.largura * 0.2,
          trecho(tempo, 1.1, 1.6, chegada)
        );
      }
    );
  },
};
