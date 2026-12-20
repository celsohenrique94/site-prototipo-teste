import {
  calcularCentro,
  chegada,
  criarCasa,
  criarSorteio,
  fechar,
  plantarArvores,
  trecho,
  type Poligono,
  type Ponto,
} from "@/lib/casos-imovel/geometria";
import { CORES, type Maquete } from "@/lib/casos-imovel/maquete";
import { limitar, misturar } from "@/lib/cena-terreno/matematica";
import type { CenaCabecalho } from "../cena";
import {
  calcularEspessuraDaMedicao,
  criarRetangulo,
  desenharVolume,
  elevar,
} from "../volumes";

const MEIA_LARGURA = 36;
const MEIA_PROFUNDIDADE = 25;
const DISTANCIA_ENTRE_CAMADAS = 7.2;

const LIMITES_DOS_LOTES: [number, number][] = [
  [-35, -24],
  [-24, -12],
  [-12, 0],
  [0, 10.5],
];
const LOTES = [
  ...LIMITES_DOS_LOTES.map(([a, b]) => criarRetangulo(a, -24, b, -5)),
  ...LIMITES_DOS_LOTES.map(([a, b]) => criarRetangulo(a, 5, b, 24)),
  criarRetangulo(19.5, -24, 35, -5),
];
const PRACA = criarRetangulo(19.5, 5, 35, 24);
const CONTORNO = criarRetangulo(
  -MEIA_LARGURA,
  -MEIA_PROFUNDIDADE,
  MEIA_LARGURA,
  MEIA_PROFUNDIDADE
);

const sorte = criarSorteio(4);
const casas = LOTES.map((lote, i) => {
  const [x, y] = calcularCentro(lote);
  return criarCasa({
    x: x + sorte() - 0.5,
    y: y - Math.sign(y) * 1.5,
    largura: 6.6 + sorte() * 1.2,
    profundidade: 7.4 + sorte() * 1.6,
    giro: 0,
    altura: i % 4 === 1 ? 5.2 : 3,
  });
});
const arvores = plantarArvores({
  sorte,
  quantidade: 30,
  meiaLargura: MEIA_LARGURA,
  meiaProfundidade: MEIA_PROFUNDIDADE,
  casas,
  ocupado: (x, y) =>
    Math.abs(y) < 6.6 ||
    (x > 8.8 && x < 21) ||
    (x < 10 && [-24, -12, 0].some((divisa) => Math.abs(x - divisa) < 1.8)),
});

const PLATOS: { contorno: Poligono; altura: number }[] = [
  { contorno: criarRetangulo(-35, -24, 10.5, -5), altura: 0.9 },
  { contorno: criarRetangulo(19.5, -24, 35, -5), altura: 0.9 },
  { contorno: criarRetangulo(-35, 5, 10.5, 24), altura: 0.5 },
  { contorno: PRACA, altura: 0.5 },
];
const RUAS: Poligono = [
  [-MEIA_LARGURA, -3.6],
  [11.8, -3.6],
  [11.8, -MEIA_PROFUNDIDADE],
  [18, -MEIA_PROFUNDIDADE],
  [18, -3.6],
  [MEIA_LARGURA, -3.6],
  [MEIA_LARGURA, 3.6],
  [18, 3.6],
  [18, MEIA_PROFUNDIDADE],
  [11.8, MEIA_PROFUNDIDADE],
  [11.8, 3.6],
  [-MEIA_LARGURA, 3.6],
];
const REDES_DE_DRENAGEM: Poligono[] = [
  [
    [-33, 0],
    [14.9, 0],
    [14.9, 24],
  ],
  [
    [14.9, -24],
    [14.9, 0],
  ],
  [
    [33, 0],
    [14.9, 0],
  ],
];
const BOCAS_DE_LOBO: Ponto[] = [
  [-30, 0],
  [-18, 0],
  [-6, 0],
  [5, 0],
  [14.9, 0],
  [25, 0],
  [14.9, -14],
  [14.9, 13],
];

interface Camada {
  nome: string;
  desenhar: (maquete: Maquete, tempo: number, encaixe: number) => void;
}

const CAMADAS: Camada[] = [
  {
    nome: "Terraplenagem",
    desenhar(maquete) {
      for (const { contorno, altura } of PLATOS) {
        desenharVolume(maquete, [contorno], {
          base: 0,
          altura,
          corTopo: "#F4F4F0",
        });
      }
    },
  },
  {
    nome: "Drenagem",
    desenhar(maquete, tempo) {
      const { ctx, camera, noChao } = maquete;
      const espessura = calcularEspessuraDaMedicao(maquete);
      maquete.comOpacidade(1 - trecho(tempo, 4.9, 5.5), () => {
        for (const rede of REDES_DE_DRENAGEM) {
          maquete.contornar(noChao(rede), "#8B9CF0", espessura * 1.7);
        }
        ctx.setLineDash([camera.escala, camera.escala * 1.4]);
        ctx.lineDashOffset = -tempo * camera.escala * 5;
        for (const rede of REDES_DE_DRENAGEM) {
          maquete.contornar(noChao(rede), "#FFFFFF", espessura * 0.6);
        }
        ctx.setLineDash([]);
        for (const [x, y] of BOCAS_DE_LOBO) {
          const tampa = noChao(
            criarRetangulo(x - 0.9, y - 0.9, x + 0.9, y + 0.9)
          );
          maquete.pintarForma(tampa, CORES.cobalto);
          maquete.contornar(fechar(tampa), "#C9D2F5", 1);
        }
      });
    },
  },
  {
    nome: "Pavimentação",
    desenhar(maquete) {
      const { ctx, camera } = maquete;
      const eixoDaRua: Ponto[] = [
        [-MEIA_LARGURA, 0],
        [MEIA_LARGURA, 0],
      ];
      maquete.pintarChao(RUAS, CORES.rua);
      ctx.save();
      ctx.setLineDash([camera.escala * 1.6, camera.escala * 1.6]);
      maquete.contornar(
        maquete.noChao(eixoDaRua),
        "#C3CADF",
        Math.max(1, camera.escala * 0.2)
      );
      ctx.restore();
    },
  },
  {
    nome: "Urbanismo",
    desenhar(maquete, _tempo, encaixe) {
      const fio = maquete.espessuraDoFio() * 1.35;
      const contornarNoChao = (area: Poligono) =>
        maquete.contornar(maquete.noChao(fechar(area)), CORES.cobalto, fio);
      for (const lote of LOTES) {
        maquete.pintarChao(lote, "#F0F1EE", 1 - encaixe * 0.2);
        contornarNoChao(lote);
      }
      maquete.pintarChao(PRACA, CORES.verde);
      contornarNoChao(PRACA);
    },
  },
  {
    nome: "Arquitetura",
    desenhar(maquete) {
      maquete.desenharSombras({ casas, arvores });
      maquete.desenharObjetos({ casas, arvores });
    },
  },
];

/** Os projetos flutuam como folhas e se encaixam, um a um, no mesmo terreno. */
export const projetos: CenaCabecalho = {
  duracao: 7.4,
  calcularVista(tempo, compacta) {
    const juntos = trecho(tempo, 2.6, 6.8);
    return {
      giro: -0.42,
      inclinacao: misturar(0.62, 0.8, juntos),
      largura: misturar(compacta ? 128 : 144, compacta ? 96 : 112, juntos),
      foco: [compacta ? 0 : misturar(19, 4, juntos), 0],
      descida: misturar(compacta ? 13 : 14, compacta ? 0 : 1, juntos),
    };
  },
  desenhar(maquete, tempo, compacta) {
    const abertura = trecho(tempo, 0.1, 1.5, chegada);
    maquete.desenharBase(MEIA_LARGURA, MEIA_PROFUNDIDADE);

    CAMADAS.forEach(({ nome, desenhar }, i) => {
      const inicio = 2 + i * 0.75;
      const encaixe = trecho(tempo, inicio, inicio + 1.3);
      const altura =
        (i + 1) * DISTANCIA_ENTRE_CAMADAS * abertura * (1 - encaixe);
      elevar(maquete, altura, () => {
        maquete.comOpacidade((1 - encaixe) * abertura, () => {
          const folha = maquete.noChao(CONTORNO);
          maquete.pintarForma(folha, "rgba(201,210,245,.1)");
          maquete.contornar(fechar(folha), "rgba(201,210,245,.55)", 1);
        });
        maquete.comOpacidade(limitar(abertura * 1.6 - i * 0.12), () =>
          desenhar(maquete, tempo, encaixe)
        );
        if (compacta) return;
        maquete.comOpacidade(abertura * limitar(1.3 - encaixe * 1.7), () => {
          const [x, y] = maquete.projetar(MEIA_LARGURA, MEIA_PROFUNDIDADE);
          maquete.escrever(nome, x + 14, y + 4, 13, "#FFFFFF", 600);
        });
      });
    });
  },
};
