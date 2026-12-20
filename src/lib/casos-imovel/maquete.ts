import { limitar, misturar } from "@/lib/cena-terreno/matematica";
import {
  calcularCentro,
  calcularContorno,
  entre,
  fechar,
  type Arvore,
  type Casa,
  type Muro,
  type Poligono,
  type Ponto,
} from "./geometria";

export const CORES = {
  tinta: "#0B0D14",
  cobalto: "#1D277A",
  campo: "#FF6B1A",
  regular: "#C3CDF7",
  terreno: "#EDEEEA",
  rua: "#FBFBFA",
  terraBatida: "#E6E1D5",
  verde: "#E3EADF",
  apoio: "#4D5263",
} as const;

type Ponto3D = [number, number, number];
export type RGB = [number, number, number];

export const FACE_CLARA: RGB = [255, 255, 255];
export const FACE_ESCURA: RGB = [120, 131, 180];
export const DIRECAO_LUZ: Ponto3D = [-0.5493, 0.3496, 0.759];
const DIRECAO_SOMBRA: Ponto = [0.62, -0.3];
const ESPESSURA_BASE = 2.2;

export interface Objetos {
  casas: Casa[];
  arvores: Arvore[];
  muros?: Muro[];
}

export interface Documento {
  x: number;
  y: number;
  largura: number;
  altura: number;
  margem: number;
  corpo: number;
}

interface OpcoesDocumento {
  proporcao?: number;
  larguraMinima?: number;
  /** Distância da folha ao centro da maquete, em metros da cena. */
  afastamento?: number;
  opacidade?: number;
}

/** Construção desenhada dentro do lote, na miniatura da matrícula. */
interface Construcao {
  contorno: Poligono;
  proporcao: number;
}

interface OpcoesFicha {
  lote: Poligono;
  posicao?: Ponto;
  base?: number;
  chegou?: number;
  opacidade?: number;
  largura?: number;
  construcao?: Construcao;
}

/**
 * Desenha a maquete branca vista do alto. As cenas usam metros no chão (x, y) e
 * na altura (z); a câmera converte para a tela.
 */
export function criarMaquete(ctx: CanvasRenderingContext2D, fonte: string) {
  const camera = {
    giro: 0,
    inclinacao: 0,
    escala: 1,
    centroX: 0,
    centroY: 0,
    margem: 0,
  };

  const projetar = (x: number, y: number, z = 0): Ponto => {
    const cosseno = Math.cos(camera.giro);
    const seno = Math.sin(camera.giro);
    const profundidade = x * seno + y * cosseno;
    return [
      camera.centroX + camera.escala * (x * cosseno - y * seno),
      camera.centroY +
        camera.escala *
          (profundidade * Math.sin(camera.inclinacao) -
            z * Math.cos(camera.inclinacao)),
    ];
  };

  const noChao = (pontos: Poligono, z = 0): Poligono =>
    pontos.map(([x, y]) => projetar(x, y, z));

  const distancia = (x: number, y: number) =>
    x * Math.sin(camera.giro) + y * Math.cos(camera.giro);

  const comOpacidade = (opacidade: number, desenhar: () => void) => {
    if (opacidade <= 0) return;
    ctx.save();
    ctx.globalAlpha *= Math.min(1, opacidade);
    desenhar();
    ctx.restore();
  };

  function percorrer(pontos: Poligono) {
    pontos.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  }

  function pintarForma(pontos: Poligono, preenchimento: string) {
    ctx.beginPath();
    percorrer(pontos);
    ctx.closePath();
    ctx.fillStyle = preenchimento;
    ctx.fill();
  }

  function contornar(pontos: Poligono, traco: string, espessura: number) {
    ctx.beginPath();
    percorrer(pontos);
    ctx.strokeStyle = traco;
    ctx.lineWidth = espessura;
    ctx.lineJoin = ctx.lineCap = "round";
    ctx.stroke();
  }

  function pintarChao(pontos: Poligono, preenchimento: string, opacidade = 1) {
    comOpacidade(opacidade, () => pintarForma(noChao(pontos), preenchimento));
  }

  /** Traça só uma parte do caminho, como uma caneta em movimento. */
  function tracar(
    pontos: Poligono,
    proporcao: number,
    traco: string,
    espessura: number
  ) {
    if (proporcao <= 0) return;
    if (proporcao >= 1) return contornar(pontos, traco, espessura);

    const comprimentos = pontos
      .slice(1)
      .map(([x, y], i) => Math.hypot(x - pontos[i][0], y - pontos[i][1]));
    let resta = comprimentos.reduce((a, b) => a + b, 0) * proporcao;
    const feitos: Poligono = [pontos[0]];
    for (let i = 0; i < comprimentos.length && resta > 0; i++) {
      const parte = Math.min(1, resta / (comprimentos[i] || 1));
      feitos.push([
        misturar(pontos[i][0], pontos[i + 1][0], parte),
        misturar(pontos[i][1], pontos[i + 1][1], parte),
      ]);
      resta -= comprimentos[i];
    }
    contornar(feitos, traco, espessura);
  }

  const espessuraDoFio = () => Math.max(1.2, camera.escala * 0.17);

  /** O desfoque da sombra ignora a escala da tela, então é corrigido aqui. */
  function comSombra(
    desfoque: number,
    deslocamento: number,
    cor: string,
    desenhar: () => void
  ) {
    const densidade = ctx.getTransform().a;
    ctx.save();
    ctx.shadowColor = cor;
    ctx.shadowBlur = desfoque * densidade;
    ctx.shadowOffsetY = deslocamento * densidade;
    desenhar();
    ctx.restore();
  }

  function pintarFace(pontos: Ponto3D[], normal: Ponto3D) {
    const visivel =
      (normal[0] * Math.sin(camera.giro) + normal[1] * Math.cos(camera.giro)) *
        Math.cos(camera.inclinacao) +
      normal[2] * Math.sin(camera.inclinacao);
    if (visivel <= 0) return;
    const luz = limitar(
      normal[0] * DIRECAO_LUZ[0] +
        normal[1] * DIRECAO_LUZ[1] +
        normal[2] * DIRECAO_LUZ[2]
    );
    const brilho = limitar(0.2 + luz * 0.9);
    const canais = FACE_ESCURA.map((canal, i) =>
      Math.round(misturar(canal, FACE_CLARA[i], brilho))
    );
    const cor = `rgb(${canais.join(",")})`;
    const naTela = pontos.map(([x, y, z]) => projetar(x, y, z));
    pintarForma(naTela, cor);
    // O contorno da mesma cor esconde a fresta entre as faces.
    contornar(fechar(naTela), cor, 0.6);
  }

  function desenharCasa(casa: Casa) {
    const { largura, profundidade, altura, giro, cantos } = casa;
    const subida = Math.min(largura, profundidade) * 0.24;
    const topo = altura + subida;
    const cosseno = Math.cos(giro);
    const seno = Math.sin(giro);
    const virar = (a: number, b: number, z: number): Ponto3D => [
      a * cosseno - b * seno,
      a * seno + b * cosseno,
      z,
    ];
    const noNivel = ([x, y]: Ponto, z: number): Ponto3D => [x, y, z];
    const meio = (a: Ponto, b: Ponto): Ponto3D => [
      (a[0] + b[0]) / 2,
      (a[1] + b[1]) / 2,
      topo,
    ];
    const cumeeiraAoLongo = largura >= profundidade;
    const cumeeira = cumeeiraAoLongo
      ? [meio(cantos[3], cantos[0]), meio(cantos[1], cantos[2])]
      : [meio(cantos[0], cantos[1]), meio(cantos[2], cantos[3])];
    const caimento = subida / (Math.min(largura, profundidade) / 2);
    const modulo = Math.hypot(1, caimento);

    const paredes = [
      [0, 1, 0, -1],
      [1, 2, 1, 0],
      [2, 3, 0, 1],
      [3, 0, -1, 0],
    ];
    for (const [a, b, normalX, normalY] of paredes) {
      const ladoDoOitao = cumeeiraAoLongo ? normalX : normalY;
      const pontos = [
        noNivel(cantos[a], 0),
        noNivel(cantos[b], 0),
        noNivel(cantos[b], altura),
      ];
      if (ladoDoOitao) pontos.push(cumeeira[ladoDoOitao < 0 ? 0 : 1]);
      pontos.push(noNivel(cantos[a], altura));
      pintarFace(pontos, virar(normalX, normalY, 0));
    }

    const aguas: [number, number, number][] = cumeeiraAoLongo
      ? [
          [0, 1, -1],
          [3, 2, 1],
        ]
      : [
          [0, 3, -1],
          [1, 2, 1],
        ];
    for (const [a, b, lado] of aguas) {
      const inclinada = (lado * caimento) / modulo;
      pintarFace(
        [
          noNivel(cantos[a], altura),
          noNivel(cantos[b], altura),
          cumeeira[1],
          cumeeira[0],
        ],
        cumeeiraAoLongo
          ? virar(0, inclinada, 1 / modulo)
          : virar(inclinada, 0, 1 / modulo)
      );
    }
  }

  function desenharArvore({ x, y, raio }: Arvore) {
    const { escala } = camera;
    const [copaX, copaY] = projetar(x, y, raio * 1.7);
    contornar(
      [projetar(x, y), [copaX, copaY]],
      "#A9AFA4",
      Math.max(1, 0.35 * escala)
    );
    const bolas: [number, number, string][] = [
      [0, 1, "#B4C0AE"],
      [-0.19, 0.74, "#C9D3C3"],
      [-0.34, 0.4, "#DCE3D7"],
    ];
    for (const [desvio, tamanho, cor] of bolas) {
      ctx.fillStyle = cor;
      ctx.beginPath();
      ctx.arc(
        copaX + desvio * escala * raio,
        copaY + desvio * escala * raio,
        tamanho * escala * raio,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }

  function desenharMuro({ inicio, fim }: Muro, altura = 1.5) {
    if (altura <= 0.02) return;
    const topo = [projetar(...inicio, altura), projetar(...fim, altura)];
    const face = [projetar(...inicio), projetar(...fim), topo[1], topo[0]];
    pintarForma(face, "#D3D8E8");
    contornar(topo, "#FFFFFF", Math.max(1, camera.escala * 0.28));
  }

  const calcularCantos = (
    meiaLargura: number,
    meiaProfundidade: number
  ): Poligono => [
    [-meiaLargura, -meiaProfundidade],
    [meiaLargura, -meiaProfundidade],
    [meiaLargura, meiaProfundidade],
    [-meiaLargura, meiaProfundidade],
  ];

  function desenharSombraDaBase(
    meiaLargura: number,
    meiaProfundidade: number,
    cor = "rgba(5,8,40,.5)"
  ) {
    // Só a sombra aparece: a forma que a projeta fica fora da tela.
    const foraDaTela = 5000;
    ctx.save();
    const densidade = ctx.getTransform().a;
    ctx.shadowColor = cor;
    ctx.shadowBlur = camera.escala * 4.8 * densidade;
    ctx.shadowOffsetX = foraDaTela * densidade;
    pintarForma(
      calcularCantos(meiaLargura, meiaProfundidade)
        .map(([x, y]) => projetar(x + 3, y + 2, -8))
        .map(([x, y]): Ponto => [x - foraDaTela, y]),
      "#000"
    );
    ctx.restore();
  }

  function desenharBase(
    meiaLargura: number,
    meiaProfundidade: number,
    corDaSombra?: string
  ) {
    desenharSombraDaBase(meiaLargura, meiaProfundidade, corDaSombra);
    const cantos = calcularCantos(meiaLargura, meiaProfundidade);

    const laterais = [
      [1, 2, 1, 0],
      [2, 3, 0, 1],
      [3, 0, -1, 0],
      [0, 1, 0, -1],
    ];
    for (const [a, b, normalX, normalY] of laterais) {
      if (distancia(normalX, normalY) <= 0) continue;
      pintarForma(
        [
          projetar(...cantos[a]),
          projetar(...cantos[b]),
          projetar(...cantos[b], -ESPESSURA_BASE),
          projetar(...cantos[a], -ESPESSURA_BASE),
        ],
        normalX > 0 ? "#AEB6DA" : "#CDD3EA"
      );
    }
    pintarChao(cantos, CORES.terreno);
  }

  /** Todas as sombras num só caminho, para não escurecer onde se cruzam. */
  function desenharSombras({ casas, arvores }: Objetos) {
    ctx.beginPath();
    const somar = (pontos: Poligono) => {
      percorrer(noChao(pontos));
      ctx.closePath();
    };
    for (const { cantos, altura } of casas) {
      const deslocados = cantos.map(([x, y]): Ponto => [
        x + DIRECAO_SOMBRA[0] * (altura + 1),
        y + DIRECAO_SOMBRA[1] * (altura + 1),
      ]);
      somar(calcularContorno([...cantos, ...deslocados]));
    }
    for (const { x, y, raio } of arvores) {
      const lados = 14;
      somar(
        Array.from({ length: lados }, (_, i): Ponto => {
          const angulo = (i / lados) * Math.PI * 2;
          return [
            x + (DIRECAO_SOMBRA[0] * 1.6 + Math.cos(angulo)) * raio,
            y + (DIRECAO_SOMBRA[1] * 1.6 + Math.sin(angulo)) * raio,
          ];
        })
      );
    }
    ctx.fillStyle = "rgba(29,39,122,.13)";
    ctx.fill("nonzero");
  }

  /** Pinta do fundo para a frente. */
  function desenharObjetos(
    { casas, arvores, muros = [] }: Objetos,
    alturaDoMuro?: (muro: Muro) => number
  ) {
    const fila: [number, () => void][] = [
      ...casas.map((casa): [number, () => void] => [
        distancia(casa.x, casa.y),
        () => desenharCasa(casa),
      ]),
      ...arvores.map((arvore): [number, () => void] => [
        distancia(arvore.x, arvore.y),
        () => desenharArvore(arvore),
      ]),
      ...muros.map((muro): [number, () => void] => [
        distancia(
          (muro.inicio[0] + muro.fim[0]) / 2,
          (muro.inicio[1] + muro.fim[1]) / 2
        ),
        () => desenharMuro(muro, alturaDoMuro?.(muro)),
      ]),
    ];
    fila.sort((a, b) => a[0] - b[0]).forEach(([, desenhar]) => desenhar());
  }

  /** Haste laranja que marca um ponto medido. */
  function desenharMarco([x, y]: Ponto, chegou: number) {
    if (chegou <= 0) return;
    const pe = projetar(x, y);
    const topo = projetar(x, y, 4.4 * chegou);
    const espessura = Math.max(1.8, camera.escala * 0.2);
    contornar([pe, topo], CORES.campo, espessura);
    ctx.beginPath();
    ctx.arc(...topo, Math.max(3.4, camera.escala * 0.5), 0, Math.PI * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.strokeStyle = CORES.campo;
    ctx.stroke();
  }

  function escreverNoChao(
    texto: string,
    [x, y]: Ponto,
    tamanho: number,
    opacidade: number,
    z = 0
  ) {
    comOpacidade(opacidade, () => {
      const origem = projetar(x, y, z);
      const direita = projetar(x + 1, y, z);
      const frente = projetar(x, y + 1, z);
      ctx.transform(
        direita[0] - origem[0],
        direita[1] - origem[1],
        frente[0] - origem[0],
        frente[1] - origem[1],
        origem[0],
        origem[1]
      );
      ctx.font = `700 ${tamanho}px ${fonte}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = CORES.cobalto;
      ctx.fillText(texto, 0, 0);
    });
  }

  function escreverMedida(valor: string, [x, y]: Ponto, opacidade: number) {
    comOpacidade(opacidade, () => {
      ctx.font = `700 ${entre(camera.escala * 1.5, 11, 14)}px ${fonte}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "rgba(255,255,255,.95)";
      ctx.lineWidth = 5;
      ctx.strokeText(valor, x, y);
      ctx.fillStyle = CORES.tinta;
      ctx.fillText(valor, x, y);
    });
  }

  function pintarFolha(x: number, y: number, largura: number, altura: number) {
    const chanfro = largura * 0.17;
    pintarForma(
      [
        [x, y],
        [x + largura - chanfro, y],
        [x + largura, y + chanfro],
        [x + largura, y + altura],
        [x, y + altura],
      ],
      "#FFFFFF"
    );
  }

  /** Encaixa um desenho visto de cima num retângulo da tela. */
  function reduzir(
    poligono: Poligono,
    [x, y, largura, altura]: [number, number, number, number],
    referencia = poligono
  ): Poligono {
    const xs = referencia.map((ponto) => ponto[0]);
    const ys = referencia.map((ponto) => ponto[1]);
    const [esquerda, direita] = [Math.min(...xs), Math.max(...xs)];
    const [topo, base] = [Math.min(...ys), Math.max(...ys)];
    const escala = Math.min(largura / (direita - esquerda), altura / (base - topo));
    return poligono.map(([px, py]) => [
      x + largura / 2 + (px - (esquerda + direita) / 2) * escala,
      y + altura / 2 + (py - (topo + base) / 2) * escala,
    ]);
  }

  /** Folha grande no alto da cena; devolve onde escrever dentro dela. */
  function desenharDocumento(opcoes: OpcoesDocumento = {}): Documento {
    const {
      proporcao = 1.3,
      larguraMinima = 112,
      afastamento = 33,
      opacidade = 1,
    } = opcoes;
    const largura = Math.max(larguraMinima, camera.escala * 13);
    const altura = largura * proporcao;
    const x = Math.max(
      camera.margem,
      camera.centroX - camera.escala * afastamento
    );
    comOpacidade(opacidade, () =>
      comSombra(26, 12, "rgba(5,8,40,.35)", () =>
        pintarFolha(x, 0, largura, altura)
      )
    );
    return {
      x,
      y: 0,
      largura,
      altura,
      margem: largura * 0.11,
      corpo: Math.max(11, largura * 0.088),
    };
  }

  function escrever(
    texto: string,
    x: number,
    y: number,
    tamanho: number,
    cor: string,
    peso = 700,
    alinhamento: CanvasTextAlign = "left"
  ) {
    ctx.textAlign = alinhamento;
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = cor;
    ctx.font = `${peso} ${tamanho}px ${fonte}`;
    ctx.fillText(texto, x, y);
  }

  function escreverTitulo(documento: Documento, titulo: string, opacidade = 1) {
    const { x, y, margem, corpo } = documento;
    comOpacidade(opacidade, () =>
      escrever(titulo, x + margem, y + margem + corpo * 0.8, corpo, CORES.tinta)
    );
  }

  /** Rótulo pequeno com o valor em destaque, no pé da folha. */
  function escreverRodape(
    documento: Documento,
    rotulo: string,
    valor: string,
    cor: string,
    opacidade = 1
  ) {
    const { x, y, altura, margem, corpo } = documento;
    comOpacidade(opacidade, () => {
      escrever(
        rotulo,
        x + margem,
        y + altura - margem - corpo * 1.25,
        corpo * 0.86,
        CORES.apoio,
        500
      );
      escrever(valor, x + margem, y + altura - margem, corpo * 1.18, cor);
    });
  }

  function pintarFicha(
    x: number,
    y: number,
    largura: number,
    lote: Poligono,
    construcao?: Construcao
  ) {
    const altura = largura * 1.32;
    comSombra(10, 4, "rgba(11,13,60,.3)", () =>
      pintarFolha(x, y, largura, altura)
    );
    const espaco: [number, number, number, number] = [
      x + largura * 0.2,
      y + altura * 0.12,
      largura * 0.6,
      altura * 0.46,
    ];
    const miniatura = reduzir(lote, espaco);
    pintarForma(miniatura, "rgba(29,39,122,.16)");
    contornar(fechar(miniatura), CORES.cobalto, 1.3);
    if (construcao) {
      const { contorno, proporcao } = construcao;
      const casa = reduzir(contorno, espaco, lote);
      comOpacidade(proporcao, () => pintarForma(casa, CORES.cobalto));
      tracar(fechar(casa), proporcao, CORES.cobalto, 1.3);
    }
    ctx.fillStyle = "#B9BFD6";
    [0.68, 0.78, 0.88].forEach((linha, i) =>
      ctx.fillRect(
        x + largura * 0.18,
        y + altura * linha,
        largura * (i === 2 ? 0.38 : 0.64),
        Math.max(1.2, altura * 0.035)
      )
    );
  }

  /** Matrícula pequena, presa ao lote por uma haste. */
  function desenharFicha(opcoes: OpcoesFicha) {
    const {
      lote,
      posicao = calcularCentro(lote),
      base = 4.4,
      chegou = 1,
      opacidade = 1,
      largura = Math.max(27, camera.escala * 5),
      construcao,
    } = opcoes;
    comOpacidade(Math.min(limitar(chegou * 1.6), opacidade), () => {
      const pe = projetar(...posicao, base);
      const topo = projetar(...posicao, base + 5.5 * chegou);
      contornar([topo, pe], CORES.cobalto, 1.4);
      pintarFicha(
        topo[0] - largura / 2,
        topo[1] - largura * 1.32,
        largura,
        lote,
        construcao
      );
    });
  }

  return {
    ctx,
    camera,
    projetar,
    noChao,
    comOpacidade,
    comSombra,
    percorrer,
    pintarForma,
    pintarChao,
    contornar,
    tracar,
    espessuraDoFio,
    desenharSombraDaBase,
    desenharBase,
    desenharSombras,
    desenharObjetos,
    desenharMarco,
    escreverNoChao,
    escreverMedida,
    pintarFolha,
    pintarFicha,
    reduzir,
    desenharDocumento,
    escrever,
    escreverTitulo,
    escreverRodape,
    desenharFicha,
  };
}

export type Maquete = ReturnType<typeof criarMaquete>;

export interface Cena {
  meiaLargura: number;
  meiaProfundidade: number;
  giro: number;
  /** Espaço reservado acima do chão para folhas e fichas. */
  alturaReservada: number;
  /** A folha grande fica no alto: se sobrar altura na tela, a maquete desce. */
  possuiFolha: boolean;
  /** Menor e maior inclinação da câmera, usadas para enquadrar. */
  inclinacoes: [number, number];
  /** Instante, em segundos, em que cada uma das quatro etapas termina. */
  fins: [number, number, number, number];
  calcularInclinacao(tempo: number): number;
  desenhar(maquete: Maquete, tempo: number): void;
}
