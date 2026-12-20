/** Programas que rodam na placa de vídeo (GLSL), um para cada camada da cena. */

export type Campos = ReadonlyArray<readonly [nome: string, tamanho: number]>;

export interface DefinicaoPrograma {
  campos: Campos;
  vertices: string;
  pixels: string;
}

export const CABECALHO_PROGRAMA = `#version 300 es
precision highp float;
uniform mat4 uCamera;
uniform float uPlano, uClaro;
`;

/** Nuvem de pontos: aparece conforme o drone passa, do laranja à cor natural. */
export const PROGRAMA_NUVEM: DefinicaoPrograma = {
  campos: [
    ["aPosicao", 3],
    ["aCor", 3],
    ["aSorteio", 1],
    ["aTipo", 1],
  ],
  vertices: `
in vec3 aPosicao, aCor;
in float aSorteio, aTipo;
uniform float uVarredura, uMalha, uTamanhoPonto, uVegetacao;
out vec4 vCor;
void main() {
  float distancia = uVarredura - aPosicao.x - aSorteio * 2.5;
  float medido = smoothstep(0., 2.5, distancia);
  float recente = medido * exp(-max(distancia, 0.) * .16);
  vec3 posicao = aPosicao;
  posicao.y += (1. - medido) * step(.2, aSorteio) * 3.;

  float sumindo = smoothstep(0., 1., (uMalha - aPosicao.x) / 12. + (aSorteio - .5));
  if (aTipo > 1.5) {
    sumindo = smoothstep(aSorteio * .6, aSorteio * .6 + .4, uVegetacao);
    posicao.y += sumindo * (3. + aSorteio * 7.);
  }

  vec3 cor = mix(vec3(.5, .58, .92) * .75, aCor * 1.12, smoothstep(2., 26., distancia));
  cor = mix(cor, vec3(1., .42, .1) * 1.15, recente);
  float opacidade = mix(step(aSorteio, .3) * .3, .95, medido) * (1. - sumindo);
  vCor = vec4(cor, opacidade);
  gl_Position = uCamera * vec4(posicao, 1.);
  gl_PointSize = opacidade < .01
    ? 0.
    : clamp(uTamanhoPonto / gl_Position.w * (.72 + aSorteio * .5 + recente * .5), 1., 9.);
}`,
  pixels: `
in vec4 vCor;
out vec4 cor;
void main() {
  float raio = length(gl_PointCoord - .5);
  if (raio > .5) discard;
  cor = vec4(vCor.rgb, vCor.a * smoothstep(.5, .36, raio));
}`,
};

/** Modelo do terreno em triângulos, que depois se achata e vira o papel da planta. */
export const PROGRAMA_MALHA: DefinicaoPrograma = {
  campos: [
    ["aPosicao", 3],
    ["aNormal", 3],
    ["aBaricentro", 2],
    ["aSorteio", 1],
    ["aBorda", 1],
  ],
  vertices: `
in vec3 aPosicao, aNormal;
in vec2 aBaricentro;
in float aSorteio, aBorda;
uniform float uMalha;
out vec3 vNormal, vPosicao, vBaricentro;
out float vOpacidade;
void main() {
  vOpacidade = smoothstep(0., 1., (uMalha - aPosicao.x) / 12. + (aSorteio - .5)) * aBorda;
  vec3 posicao = aPosicao;
  posicao.y = posicao.y * (1. - uPlano) - .15;
  vNormal = normalize(mix(aNormal, vec3(0., 1., 0.), uPlano));
  vPosicao = aPosicao;
  vBaricentro = vec3(aBaricentro, 1. - aBaricentro.x - aBaricentro.y);
  gl_Position = uCamera * vec4(posicao, 1.);
}`,
  pixels: `
in vec3 vNormal, vPosicao, vBaricentro;
in float vOpacidade;
uniform float uSoRua;
out vec4 cor;
void main() {
  vec3 proximidade = smoothstep(vec3(0.), fwidth(vBaricentro) * 1.3, vBaricentro);
  float aresta = 1. - min(min(proximidade.x, proximidade.y), proximidade.z);
  float luz = clamp(dot(vNormal, normalize(vec3(-.65, .62, -.35))), 0., 1.);
  float eixoRua = 12. + 5. * sin(vPosicao.x * .045);
  float rua = 1. - smoothstep(3.5, 3.7, abs(vPosicao.z - eixoRua));
  vec3 modelo = mix(vec3(.085, .11, .25), vec3(.25, .33, .72), pow(luz, 1.9));
  modelo = mix(modelo, vec3(.5, .55, .68), rua * .45);
  modelo = mix(modelo, vec3(.62, .7, .95), aresta * .3);
  vec3 papel = mix(vec3(.957, .957, .945), vec3(.9, .9, .885), rua);
  vec3 passagem = mix(vec3(.5, .56, .86), papel, uClaro);
  cor = vec4(mix(modelo, passagem, uClaro), vOpacidade * mix(1., rua, uSoRua));
}`,
};

/** Casas vizinhas (tipo 0), obra (tipo 1) e drone (tipo 2). */
export const PROGRAMA_VOLUMES: DefinicaoPrograma = {
  campos: [
    ["aPosicao", 3],
    ["aNormal", 3],
    ["aCor", 3],
    ["aBase", 1],
    ["aTipo", 1],
    ["aOrdem", 1],
    ["aFace", 2],
    ["aMedidas", 2],
  ],
  vertices: `
in vec3 aPosicao, aNormal, aCor;
in float aBase, aTipo, aOrdem;
in vec2 aFace, aMedidas;
uniform float uAlturaVizinhos, uObra, uMalha, uSombra, uGiroHelice;
uniform vec3 uDrone;
out vec3 vNormal, vCor;
out vec2 vFace, vMedidas;
out float vOpacidade, vTipo;
void main() {
  vec3 posicao = aPosicao;
  vOpacidade = 1.;
  vTipo = aTipo;
  if (aTipo < .5) {
    vOpacidade = smoothstep(0., 1., (uMalha - aPosicao.x) / 10.);
    posicao.y = aBase * (1. - uPlano) + (aPosicao.y - aBase) * uAlturaVizinhos * vOpacidade;
  } else if (aTipo < 1.5) {
    vOpacidade = smoothstep(aOrdem, aOrdem + .26, uObra);
    posicao.y += (1. - vOpacidade) * 6.;
  } else {
    if (aOrdem > .5) {
      vec2 centro = sign(aPosicao.xz) * 1.75, braco = aPosicao.xz - centro;
      float c = cos(uGiroHelice + aOrdem * 9.), s = sin(uGiroHelice + aOrdem * 9.);
      posicao.xz = centro + vec2(braco.x * c - braco.y * s, braco.x * s + braco.y * c);
    }
    posicao += uDrone;
  }
  if (uSombra > .5) {
    posicao.xz += posicao.y * vec2(.55, .3);
    posicao.y = .04;
  }
  vNormal = aNormal;
  vCor = aCor;
  vFace = aFace;
  vMedidas = aMedidas;
  gl_Position = uCamera * vec4(posicao, 1.);
}`,
  pixels: `
in vec3 vNormal, vCor;
in vec2 vFace, vMedidas;
in float vOpacidade, vTipo;
uniform float uSombra, uAlturaVizinhos;
out vec4 cor;
void main() {
  if (vOpacidade < .02) discard;
  if (uSombra > .5) {
    cor = vec4(.07, .1, .28, .16 * vOpacidade * uClaro);
    return;
  }
  float luz = .5 + .5 * clamp(dot(normalize(vNormal), normalize(vec3(-.5, .75, .6))), 0., 1.);
  vec3 tom = vCor * luz * 1.08;
  if (vTipo < .5) {
    vec3 noPapel = vec3(.86, .86, .845) * mix(1., luz * 1.12, uAlturaVizinhos);
    tom = mix(vec3(.72, .76, .9) * luz, noPapel, uClaro);
  }
  vec2 pixel = fwidth(vFace), distancia = min(vFace, vMedidas - vFace);
  float aresta = 1. - min(
    smoothstep(0., pixel.x * 1.4, distancia.x),
    smoothstep(0., pixel.y * 1.4, distancia.y)
  );
  bool vidro = vTipo > .5 && vTipo < 1.5 && vCor.b > vCor.r * 2.;
  if (vidro) {
    float montante = abs(fract(vFace.x / 1.5) - .5) * 1.5;
    tom = mix(tom, vec3(.55, .62, .9), (1. - smoothstep(.04, .04 + pixel.x, montante)) * .55);
  } else {
    tom = mix(tom, vec3(.1, .13, .3), aresta * .35 * step(vTipo, 1.5));
  }
  cor = vec4(tom, vOpacidade);
}`,
};

/** Linhas da planta, traçadas aos poucos. */
export const PROGRAMA_PLANTA: DefinicaoPrograma = {
  campos: [
    ["aPonto", 2],
    ["aCor", 4],
    ["aMomento", 1],
  ],
  vertices: `
in vec2 aPonto;
in vec4 aCor;
in float aMomento;
out vec4 vCor;
out float vMomento;
void main() {
  vCor = aCor;
  vMomento = aMomento;
  gl_Position = uCamera * vec4(aPonto.x, .06, aPonto.y, 1.);
}`,
  pixels: `
in vec4 vCor;
in float vMomento;
uniform float uDesenho;
out vec4 cor;
void main() {
  if (vMomento > uDesenho) discard;
  cor = vCor;
}`,
};

/** Feixe laranja entre o drone e o solo. */
export const PROGRAMA_FEIXE: DefinicaoPrograma = {
  campos: [["aVertice", 3]],
  vertices: `
in vec3 aVertice;
uniform vec3 uDrone;
out float vSolo;
void main() {
  vSolo = aVertice.x;
  vec3 posicao = aVertice.x < .5 ? uDrone : vec3(uDrone.x, aVertice.yz);
  gl_Position = uCamera * vec4(posicao, 1.);
}`,
  pixels: `
in float vSolo;
out vec4 cor;
void main() {
  cor = vec4(1., .42, .1, mix(.34, .07, vSolo));
}`,
};

/**
 * Dissolve a cena no fundo, atrás do texto. Fica aqui, e não no CSS, porque o
 * navegador arredonda a cor semitransparente e deixa listras no fundo claro.
 */
export const PROGRAMA_VEU: DefinicaoPrograma = {
  campos: [["aCanto", 2]],
  vertices: `
in vec2 aCanto;
out vec2 vTela;
void main() {
  vTela = aCanto;
  gl_Position = vec4(aCanto * 2. - 1., 0., 1.);
}`,
  pixels: `
in vec2 vTela;
uniform vec3 uFundo;
uniform float uEmPe;
out vec4 cor;
void main() {
  float texto = uEmPe > .5
    ? 1. - smoothstep(.28, .48, 1. - vTela.y)
    : 1. - smoothstep(.28, .62, vTela.x);
  float base = uEmPe > .5
    ? 1. - smoothstep(.16, .29, vTela.y)
    : 1. - smoothstep(.05, .21, vTela.y);
  cor = vec4(uFundo, 1. - (1. - texto) * (1. - base));
}`,
};
