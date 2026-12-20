import { criarSorteio, limitar, misturar, suavizar } from "./matematica";

/*
 * Terreno ILUSTRATIVO, gerado por cálculo. Será trocado pelo levantamento real
 * da Quadrat: quem consome só depende do formato devolvido por `criarTerreno`.
 */

type Cor = readonly [number, number, number];
type CorComOpacidade = readonly [number, number, number, number];
type Ponto2D = readonly [number, number];
type Ponto3D = readonly [number, number, number];

interface Casa {
  x: number;
  z: number;
  largura: number;
  profundidade: number;
  altura: number;
  giro: number;
  base: number;
}

interface Caixa {
  x: number;
  z: number;
  largura: number;
  profundidade: number;
  piso: number;
  topo: number;
  giro?: number;
  base?: number;
  tipo: number;
  ordem?: number;
  cor: Cor;
}

export interface GeometriaTerreno {
  nuvem: Float32Array;
  malha: Float32Array;
  volumes: Float32Array;
  planta: Float32Array;
  /** Os vértices do drone ficam no fim de `volumes`, depois das edificações. */
  verticesDrone: number;
}

const MEIA_LARGURA = 64;
const FUNDO = -44;
const FRENTE = 42;
const MEIA_RUA = 3.6;

const TIPO_PONTO = { solo: 0, edificacao: 1, vegetacao: 2 } as const;
const TIPO_VOLUME = { vizinho: 0, obra: 1, drone: 2 } as const;

const DIVISAS = [-54, -34, -11, 17, 36, 54];
const FUNDO_LOTES_NORTE = -22;
const FUNDO_LOTES_SUL = 36;

const eixoRua = (x: number) => 12 + 5 * Math.sin(x * 0.045);
const frenteLotesNorte = (x: number) => eixoRua(x) - 6;
const frenteLotesSul = (x: number) => eixoRua(x) + 6;
const distanciaBorda = (x: number, z: number) =>
  Math.min(MEIA_LARGURA - Math.abs(x), z - FUNDO, FRENTE - z);

function criarRelevo(sortear: () => number) {
  const tabela = Array.from({ length: 4096 }, sortear);
  const celula = (i: number, j: number) =>
    tabela[(((i * 73 + j * 179) % 4096) + 4096) % 4096];

  const ruido = (x: number, z: number) => {
    const i = Math.floor(x);
    const j = Math.floor(z);
    const a = suavizar(0, 1, x - i);
    const b = suavizar(0, 1, z - j);
    return misturar(
      misturar(celula(i, j), celula(i + 1, j), a),
      misturar(celula(i, j + 1), celula(i + 1, j + 1), a),
      b
    );
  };

  const morros = (x: number, z: number) =>
    13 * Math.exp(-((x + 44) ** 2 / 620 + (z + 36) ** 2 / 300)) +
    9 * Math.exp(-((x - 50) ** 2 / 500 + (z + 36) ** 2 / 260)) -
    0.05 * z +
    2.6 * ruido(x * 0.07 + 9, z * 0.07 + 4) +
    0.7 * ruido(x * 0.25, z * 0.25);

  // O terreno é nivelado junto à rua e volta ao relevo natural ao se afastar dela.
  const altura = (x: number, z: number) =>
    misturar(
      morros(x, eixoRua(x)),
      morros(x, z),
      suavizar(MEIA_RUA, 10, Math.abs(z - eixoRua(x)))
    );

  return { ruido, altura };
}

type Relevo = ReturnType<typeof criarRelevo>;

function criarCasas({ altura }: Relevo): Casa[] {
  const medidas = [
    [-44, -7, 10, 9, 4.2, 0.1],
    [-23, -5, 12, 8, 4.6, -0.06],
    [-21, -16, 6, 5, 3, 0],
    [27, -2, 9, 12, 4.4, 0.12],
    [45, 0, 11, 8, 5, 0.05],
    [44, -13, 6, 6, 3, 0.1],
    [-45, 24, 11, 8, 4.4, -0.12],
    [-23, 23, 9, 10, 4.8, -0.1],
    [1, 29, 12, 8, 4.2, 0.1],
    [26, 30, 9, 9, 4.6, 0.03],
    [46, 29, 12, 8, 4.4, -0.1],
  ];
  return medidas.map(([x, z, largura, profundidade, alturaCasa, giro]) => ({
    x,
    z,
    largura,
    profundidade,
    altura: alturaCasa,
    giro,
    base: altura(x, z) - 0.4,
  }));
}

function girarNaCasa(casa: Casa, u: number, v: number): Ponto2D {
  const cosseno = Math.cos(casa.giro);
  const seno = Math.sin(casa.giro);
  return [
    casa.x + u * cosseno + v * seno,
    casa.z - u * seno + v * cosseno,
  ];
}

function estaNaCasa(casas: Casa[], x: number, z: number, folga = 0): boolean {
  return casas.some((casa) => {
    const dx = x - casa.x;
    const dz = z - casa.z;
    const cosseno = Math.cos(casa.giro);
    const seno = Math.sin(casa.giro);
    return (
      Math.abs(dx * cosseno - dz * seno) < casa.largura / 2 + folga &&
      Math.abs(dx * seno + dz * cosseno) < casa.profundidade / 2 + folga
    );
  });
}

function plantarArvores(
  sortear: () => number,
  { altura }: Relevo,
  casas: Casa[]
) {
  const arvores: Array<{
    x: number;
    z: number;
    raio: number;
    altura: number;
    base: number;
  }> = [];

  for (let tentativa = 0; tentativa < 4000; tentativa++) {
    if (arvores.length === 150) break;
    const x = (sortear() * 2 - 1) * (MEIA_LARGURA - 3);
    const z = misturar(FUNDO + 3, FRENTE - 3, sortear());
    const naMata = z < FUNDO_LOTES_NORTE || Math.abs(x) > 54;
    const noLoteDaObra = x > -13 && x < 19 && z > -24 && z < 8;

    if (Math.abs(z - eixoRua(x)) < 6.5 || estaNaCasa(casas, x, z, 2.2)) continue;
    if (!naMata && sortear() > (noLoteDaObra ? 0.1 : 0.16)) continue;

    const raio = misturar(1.5, 2.9, sortear());
    const encostaEmOutra = arvores.some(
      (outra) =>
        Math.hypot(outra.x - x, outra.z - z) < (outra.raio + raio) * 0.8
    );
    if (encostaEmOutra) continue;

    arvores.push({
      x,
      z,
      raio,
      altura: misturar(3.6, 7.5, sortear()),
      base: altura(x, z),
    });
  }
  return arvores;
}

type Arvores = ReturnType<typeof plantarArvores>;

function criarNuvem(
  sortear: () => number,
  relevo: Relevo,
  casas: Casa[],
  arvores: Arvores,
  densidade: number
): Float32Array {
  const dados: number[] = [];
  const adicionar = (
    x: number,
    y: number,
    z: number,
    [r, g, b]: Cor,
    tipo: number
  ) => {
    const variacao = 0.82 + sortear() * 0.36;
    dados.push(x, y, z, r * variacao, g * variacao, b * variacao, sortear(), tipo);
  };

  const corDoSolo = (x: number, z: number): Cor => {
    const distanciaRua = Math.abs(z - eixoRua(x));
    if (distanciaRua < 0.14 && Math.sin(x * 1.2) > 0) return [0.95, 0.9, 0.7];
    if (distanciaRua < MEIA_RUA) return [0.42, 0.44, 0.5];
    if (distanciaRua < 5.2) return [0.68, 0.68, 0.66];
    const secura = relevo.ruido(x * 0.09 + 40, z * 0.09);
    return [
      misturar(0.3, 0.56, secura),
      misturar(0.35, 0.5, secura),
      misturar(0.28, 0.38, secura),
    ];
  };

  for (let n = 0; n < 150000 * densidade; n++) {
    const x = (sortear() * 2 - 1) * MEIA_LARGURA;
    const z = misturar(FUNDO, FRENTE, sortear());
    if (distanciaBorda(x, z) < sortear() * 9 || estaNaCasa(casas, x, z)) continue;
    const y = relevo.altura(x, z) + (sortear() - 0.5) * 0.12;
    adicionar(x, y, z, corDoSolo(x, z), TIPO_PONTO.solo);
  }

  const coresTelhado: Cor[] = [
    [0.62, 0.39, 0.31],
    [0.54, 0.35, 0.29],
    [0.56, 0.56, 0.57],
  ];
  for (const casa of casas) {
    const { largura, profundidade } = casa;
    const telhado = coresTelhado[Math.floor(sortear() * coresTelhado.length)];
    const pontosTelhado = largura * profundidade * 42 * densidade;
    for (let n = 0; n < pontosTelhado; n++) {
      const [x, z] = girarNaCasa(
        casa,
        (sortear() - 0.5) * largura,
        (sortear() - 0.5) * profundidade
      );
      adicionar(x, casa.base + casa.altura, z, telhado, TIPO_PONTO.edificacao);
    }

    const pontosParedes = (largura + profundidade) * casa.altura * 46 * densidade;
    for (let n = 0; n < pontosParedes; n++) {
      const lado = sortear() < 0.5 ? -0.5 : 0.5;
      const posicao = sortear() - 0.5;
      const paredeFrontal = sortear() < largura / (largura + profundidade);
      const [x, z] = paredeFrontal
        ? girarNaCasa(casa, posicao * largura, lado * profundidade)
        : girarNaCasa(casa, lado * largura, posicao * profundidade);
      const y = casa.base + sortear() * casa.altura;
      adicionar(x, y, z, [0.72, 0.72, 0.7], TIPO_PONTO.edificacao);
    }
  }

  for (const arvore of arvores) {
    const vermelho = misturar(0.2, 0.33, sortear());
    const verde = misturar(0.33, 0.43, sortear());
    for (let n = 0; n < 280 * densidade * arvore.raio; n++) {
      const angulo = sortear() * Math.PI * 2;
      const elevacao = sortear() * 2 - 1;
      const raio = arvore.raio * (0.72 + 0.28 * sortear());
      const raioHorizontal = Math.sqrt(1 - elevacao * elevacao) * raio;
      const luz = 0.72 + 0.42 * elevacao;
      adicionar(
        arvore.x + Math.cos(angulo) * raioHorizontal,
        arvore.base + arvore.altura - arvore.raio * 0.7 + elevacao * raio * 1.05,
        arvore.z + Math.sin(angulo) * raioHorizontal,
        [vermelho * luz, verde * luz, 0.28 * luz],
        TIPO_PONTO.vegetacao
      );
    }
  }
  return new Float32Array(dados);
}

function criarMalha(
  sortear: () => number,
  { altura }: Relevo,
  colunas: number,
  linhas: number
): Float32Array {
  const dados: number[] = [];
  const nos: Ponto3D[] = [];
  const passoX = (2 * MEIA_LARGURA) / colunas;
  const passoZ = (FRENTE - FUNDO) / linhas;
  const deslocar = (indice: number, total: number) =>
    indice % total ? (sortear() - 0.5) * 0.75 : 0;

  for (let j = 0; j <= linhas; j++) {
    for (let i = 0; i <= colunas; i++) {
      const x = -MEIA_LARGURA + (i + deslocar(i, colunas)) * passoX;
      const z = FUNDO + (j + deslocar(j, linhas)) * passoZ;
      nos.push([x, altura(x, z), z]);
    }
  }

  const adicionarTriangulo = (a: Ponto3D, b: Ponto3D, c: Ponto3D) => {
    const [ux, uy, uz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const [vx, vy, vz] = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const normal = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    const tamanho = Math.hypot(...normal) * (normal[1] < 0 ? -1 : 1);
    const aleatorio = sortear();
    [a, b, c].forEach((vertice, indice) => {
      dados.push(
        ...vertice,
        normal[0] / tamanho,
        normal[1] / tamanho,
        normal[2] / tamanho,
        indice === 0 ? 1 : 0,
        indice === 1 ? 1 : 0,
        aleatorio,
        limitar(distanciaBorda(vertice[0], vertice[2]) / 9)
      );
    });
  };

  for (let j = 0; j < linhas; j++) {
    for (let i = 0; i < colunas; i++) {
      const a = nos[j * (colunas + 1) + i];
      const b = nos[j * (colunas + 1) + i + 1];
      const c = nos[(j + 1) * (colunas + 1) + i];
      const d = nos[(j + 1) * (colunas + 1) + i + 1];
      if (sortear() < 0.5) {
        adicionarTriangulo(a, b, c);
        adicionarTriangulo(b, d, c);
      } else {
        adicionarTriangulo(a, b, d);
        adicionarTriangulo(a, d, c);
      }
    }
  }
  return new Float32Array(dados);
}

function adicionarCaixa(dados: number[], caixa: Caixa) {
  const { largura, profundidade, piso, topo, giro = 0, base = 0 } = caixa;
  const cosseno = Math.cos(giro);
  const seno = Math.sin(giro);
  const altura = topo - piso;
  const faces: Array<{ normal: Ponto3D; medidas: Ponto2D }> = [
    { normal: [0, 1, 0], medidas: [largura, profundidade] },
    { normal: [0, 0, 1], medidas: [largura, altura] },
    { normal: [0, 0, -1], medidas: [largura, altura] },
    { normal: [1, 0, 0], medidas: [profundidade, altura] },
    { normal: [-1, 0, 0], medidas: [profundidade, altura] },
  ];
  const cantos: Ponto2D[] = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 0],
    [1, 1],
    [0, 1],
  ];

  for (const { normal, medidas } of faces) {
    for (const [u, v] of cantos) {
      const faceSuperior = normal[1] === 1;
      const y = faceSuperior ? topo : misturar(piso, topo, v);
      const x = normal[0] ? (normal[0] * largura) / 2 : (u - 0.5) * largura;
      let z = (u - 0.5) * profundidade;
      if (faceSuperior) z = (v - 0.5) * profundidade;
      if (normal[2]) z = (normal[2] * profundidade) / 2;

      dados.push(
        caixa.x + x * cosseno + z * seno,
        y,
        caixa.z - x * seno + z * cosseno,
        normal[0] * cosseno + normal[2] * seno,
        normal[1],
        -normal[0] * seno + normal[2] * cosseno,
        ...caixa.cor,
        base,
        caixa.tipo,
        caixa.ordem ?? 0,
        u * medidas[0],
        v * medidas[1],
        ...medidas
      );
    }
  }
}

const COR_CLARA: Cor = [0.93, 0.93, 0.91];
const COR_VIDRO: Cor = [0.16, 0.21, 0.5];
const COR_DRONE: Cor = [0.75, 0.78, 0.86];

function criarVolumes(casas: Casa[]) {
  const dados: number[] = [];

  for (const casa of casas) {
    adicionarCaixa(dados, {
      ...casa,
      piso: casa.base,
      topo: casa.base + casa.altura,
      tipo: TIPO_VOLUME.vizinho,
      cor: COR_CLARA,
    });
  }

  const obra = { x: 3, z: -8, tipo: TIPO_VOLUME.obra };
  adicionarCaixa(dados, {
    ...obra,
    largura: 21,
    profundidade: 19,
    piso: 0,
    topo: 0.5,
    cor: COR_CLARA,
  });
  for (let andar = 0; andar < 6; andar++) {
    const naBase = andar < 2;
    const largura = naBase ? 18 : 12;
    const profundidade = naBase ? 15 : 11;
    const piso = 0.5 + andar * 3;
    const pavimento = {
      ...obra,
      x: naBase ? obra.x : obra.x - 3,
      z: naBase ? obra.z : obra.z - 2,
      ordem: 0.08 + andar * 0.12,
    };
    adicionarCaixa(dados, {
      ...pavimento,
      largura: largura - 0.9,
      profundidade: profundidade - 0.9,
      piso,
      topo: piso + 2.6,
      cor: COR_VIDRO,
    });
    adicionarCaixa(dados, {
      ...pavimento,
      largura,
      profundidade,
      piso: piso + 2.6,
      topo: piso + 3,
      cor: COR_CLARA,
    });
  }

  const inicioDrone = dados.length;
  const drone = { x: 0, z: 0, tipo: TIPO_VOLUME.drone, cor: COR_DRONE };
  adicionarCaixa(dados, {
    ...drone,
    largura: 2,
    profundidade: 1.1,
    piso: -0.35,
    topo: 0.35,
  });
  for (const giro of [Math.PI / 4, -Math.PI / 4]) {
    adicionarCaixa(dados, {
      ...drone,
      largura: 5,
      profundidade: 0.22,
      piso: -0.02,
      topo: 0.2,
      giro,
    });
  }
  for (const [ladoX, ladoZ] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    // No drone, ordem > 0.5 identifica a hélice e defasa o giro de cada uma.
    adicionarCaixa(dados, {
      ...drone,
      x: ladoX * 1.75,
      z: ladoZ * 1.75,
      largura: 2.1,
      profundidade: 0.16,
      piso: 0.42,
      topo: 0.48,
      ordem: 1 + ladoX * 0.1 + ladoZ * 0.2,
    });
  }

  const camposPorVertice = 16;
  return {
    volumes: new Float32Array(dados),
    verticesDrone: (dados.length - inicioDrone) / camposPorVertice,
  };
}

const TRACO_FORTE: CorComOpacidade = [0.043, 0.051, 0.078, 1];
const TRACO_LEVE: CorComOpacidade = [0.3, 0.32, 0.39, 0.55];
const TRACO_ARVORE: CorComOpacidade = [0.2, 0.42, 0.3, 0.6];
const TRACO_LOTE: CorComOpacidade = [0.114, 0.153, 0.478, 1];
const PREENCHIMENTO_LOTE: CorComOpacidade = [0.114, 0.153, 0.478, 0.1];
const MARCO_LOTE: CorComOpacidade = [1, 0.42, 0.1, 1];

function criarPlanta(
  sortear: () => number,
  casas: Casa[],
  arvores: Arvores
): Float32Array {
  const dados: number[] = [];

  /** `inicio` e `fim` (0 a 1) definem em que momento do desenho a linha é traçada. */
  const tracar = (
    pontos: Ponto2D[],
    espessura: number,
    cor: CorComOpacidade,
    inicio: number,
    fim: number
  ) => {
    const distancias = [0];
    for (let i = 1; i < pontos.length; i++) {
      const [anterior, atual] = [pontos[i - 1], pontos[i]];
      distancias.push(
        distancias[i - 1] +
          Math.hypot(atual[0] - anterior[0], atual[1] - anterior[1])
      );
    }
    const total = distancias[distancias.length - 1];
    const meia = espessura / 2;

    for (let i = 1; i < pontos.length; i++) {
      const [ax, az] = pontos[i - 1];
      const [bx, bz] = pontos[i];
      const comprimento = Math.hypot(bx - ax, bz - az) || 1;
      const dx = ((bx - ax) / comprimento) * meia;
      const dz = ((bz - az) / comprimento) * meia;
      const momentoA = misturar(inicio, fim, distancias[i - 1] / total);
      const momentoB = misturar(inicio, fim, distancias[i] / total);
      const vertice = (naPontaB: boolean, lado: number) => {
        const sentido = naPontaB ? 1 : -1;
        dados.push(
          (naPontaB ? bx : ax) + dx * sentido - dz * lado,
          (naPontaB ? bz : az) + dz * sentido + dx * lado,
          ...cor,
          naPontaB ? momentoB : momentoA
        );
      };
      vertice(false, 1);
      vertice(false, -1);
      vertice(true, 1);
      vertice(true, 1);
      vertice(false, -1);
      vertice(true, -1);
    }
  };

  const circulo = (x: number, z: number, raio: number, lados: number) =>
    Array.from({ length: lados + 1 }, (_, i): Ponto2D => {
      const angulo = (i / lados) * Math.PI * 2;
      return [x + Math.cos(angulo) * raio, z + Math.sin(angulo) * raio];
    });

  const acompanharRua = (
    linha: (x: number) => number,
    inicio: number,
    fim: number
  ) =>
    Array.from({ length: 41 }, (_, i): Ponto2D => {
      const x = misturar(inicio, fim, i / 40);
      return [x, linha(x)];
    });

  tracar(acompanharRua((x) => eixoRua(x) - MEIA_RUA, -60, 60), 0.28, TRACO_FORTE, 0, 0.35);
  tracar(acompanharRua((x) => eixoRua(x) + MEIA_RUA, 60, -60), 0.28, TRACO_FORTE, 0, 0.35);
  for (let x = -58; x < 58; x += 6) {
    tracar([[x, eixoRua(x)], [x + 3, eixoRua(x + 3)]], 0.16, TRACO_LEVE, 0.3, 0.36);
  }

  const primeiraDivisa = DIVISAS[0];
  const ultimaDivisa = DIVISAS[DIVISAS.length - 1];
  for (const frente of [frenteLotesNorte, frenteLotesSul]) {
    tracar(acompanharRua(frente, primeiraDivisa, ultimaDivisa), 0.16, TRACO_LEVE, 0.15, 0.45);
  }
  for (const fundo of [FUNDO_LOTES_NORTE, FUNDO_LOTES_SUL]) {
    tracar([[primeiraDivisa, fundo], [ultimaDivisa, fundo]], 0.16, TRACO_LEVE, 0.2, 0.5);
  }
  DIVISAS.forEach((x, indice) => {
    const atraso = indice * 0.03;
    tracar([[x, frenteLotesNorte(x)], [x, FUNDO_LOTES_NORTE]], 0.16, TRACO_LEVE, 0.25 + atraso, 0.42 + atraso);
    tracar([[x, frenteLotesSul(x)], [x, FUNDO_LOTES_SUL]], 0.16, TRACO_LEVE, 0.25 + atraso, 0.42 + atraso);
  });

  for (const casa of casas) {
    const meiaLargura = casa.largura / 2;
    const meiaProfundidade = casa.profundidade / 2;
    const cantos = [
      girarNaCasa(casa, -meiaLargura, -meiaProfundidade),
      girarNaCasa(casa, meiaLargura, -meiaProfundidade),
      girarNaCasa(casa, meiaLargura, meiaProfundidade),
      girarNaCasa(casa, -meiaLargura, meiaProfundidade),
    ];
    const momento = 0.4 + ((casa.x + MEIA_LARGURA) / (2 * MEIA_LARGURA)) * 0.2;
    tracar([...cantos, cantos[0]], 0.24, TRACO_FORTE, momento, momento + 0.12);
  }

  for (const arvore of arvores) {
    tracar(
      circulo(arvore.x, arvore.z, arvore.raio * 0.85, 18),
      0.1,
      TRACO_ARVORE,
      0.45 + sortear() * 0.2,
      0.7
    );
  }

  const [, , divisaEsquerda, divisaDireita] = DIVISAS;
  const frenteLote = acompanharRua(frenteLotesNorte, divisaDireita, divisaEsquerda);
  for (let i = 1; i < frenteLote.length; i++) {
    const a = frenteLote[i - 1];
    const b = frenteLote[i];
    const fundoA: Ponto2D = [a[0], FUNDO_LOTES_NORTE];
    const fundoB: Ponto2D = [b[0], FUNDO_LOTES_NORTE];
    for (const vertice of [a, b, fundoA, b, fundoB, fundoA]) {
      dados.push(...vertice, ...PREENCHIMENTO_LOTE, 0.9);
    }
  }
  tracar(
    [
      [divisaEsquerda, FUNDO_LOTES_NORTE],
      [divisaDireita, FUNDO_LOTES_NORTE],
      ...frenteLote,
      [divisaEsquerda, FUNDO_LOTES_NORTE],
    ],
    0.5,
    TRACO_LOTE,
    0.66,
    0.94
  );

  const marcos: Array<readonly [number, number, number]> = [
    [divisaEsquerda, FUNDO_LOTES_NORTE, 0.68],
    [divisaDireita, FUNDO_LOTES_NORTE, 0.76],
    [divisaDireita, frenteLotesNorte(divisaDireita), 0.84],
    [divisaEsquerda, frenteLotesNorte(divisaEsquerda), 0.92],
  ];
  for (const [x, z, momento] of marcos) {
    const borda = circulo(x, z, 0.95, 24);
    for (let i = 1; i < borda.length; i++) {
      const centro: Ponto2D = [x, z];
      for (const vertice of [centro, borda[i - 1], borda[i]]) {
        dados.push(...vertice, ...MARCO_LOTE, momento);
      }
    }
  }
  return new Float32Array(dados);
}

export function criarTerreno(telaPequena: boolean): GeometriaTerreno {
  const sortear = criarSorteio(7);
  const relevo = criarRelevo(sortear);
  const casas = criarCasas(relevo);
  const arvores = plantarArvores(sortear, relevo, casas);
  const densidade = telaPequena ? 0.4 : 1;

  return {
    nuvem: criarNuvem(sortear, relevo, casas, arvores, densidade),
    malha: telaPequena
      ? criarMalha(sortear, relevo, 44, 30)
      : criarMalha(sortear, relevo, 62, 42),
    planta: criarPlanta(sortear, casas, arvores),
    ...criarVolumes(casas),
  };
}
