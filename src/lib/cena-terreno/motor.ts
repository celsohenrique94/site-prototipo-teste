import { calcularCamera } from "./camera";
import { calcularQuadroParado } from "./etapas";
import { limitar, misturar, suavizar } from "./matematica";
import {
  CABECALHO_PROGRAMA,
  PROGRAMA_FEIXE,
  PROGRAMA_MALHA,
  PROGRAMA_NUVEM,
  PROGRAMA_PLANTA,
  PROGRAMA_VOLUMES,
  type DefinicaoPrograma,
} from "./programas";
import type { GeometriaTerreno } from "./terreno";

interface ElementosCena {
  secao: HTMLElement;
  palco: HTMLElement;
  tela: HTMLCanvasElement;
  terreno: GeometriaTerreno;
  telaPequena: boolean;
  aoProgredir: (progresso: number) => void;
}

const FUNDO_ESCURO = [11, 13, 20];
const FUNDO_CLARO = [244, 244, 241];
const INICIO_VARREDURA = -72;
const FIM_VARREDURA = 78;
const MALHA_OCULTA = -80;
const VERTICES_FEIXE = new Float32Array([0, 0, 0, 1, 0, -38, 1, 0, 36]);

function criarCamada(
  gl: WebGL2RenderingContext,
  definicao: DefinicaoPrograma,
  dados: Float32Array
) {
  const programa = gl.createProgram();
  for (const [tipo, codigo] of [
    [gl.VERTEX_SHADER, definicao.vertices],
    [gl.FRAGMENT_SHADER, definicao.pixels],
  ] as const) {
    const shader = gl.createShader(tipo);
    if (!shader) throw new Error("A placa de vídeo recusou a cena.");
    gl.shaderSource(shader, CABECALHO_PROGRAMA + codigo);
    gl.compileShader(shader);
    gl.attachShader(programa, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(programa);
  if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(programa) ?? "Falha ao montar a cena.");
  }

  const formato = gl.createVertexArray();
  const buffer = gl.createBuffer();
  gl.bindVertexArray(formato);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, dados, gl.STATIC_DRAW);
  const camposPorVertice = definicao.campos.reduce(
    (total, [, tamanho]) => total + tamanho,
    0
  );
  let deslocamento = 0;
  for (const [nome, tamanho] of definicao.campos) {
    const local = gl.getAttribLocation(programa, nome);
    if (local >= 0) {
      gl.enableVertexAttribArray(local);
      gl.vertexAttribPointer(
        local,
        tamanho,
        gl.FLOAT,
        false,
        camposPorVertice * 4,
        deslocamento * 4
      );
    }
    deslocamento += tamanho;
  }

  const locais = new Map<string, WebGLUniformLocation | null>();
  const localizar = (nome: string) => {
    if (!locais.has(nome)) {
      locais.set(nome, gl.getUniformLocation(programa, nome));
    }
    return locais.get(nome) ?? null;
  };

  return {
    vertices: dados.length / camposPorVertice,
    ativar(matriz: Float32Array, valores: Record<string, number | number[]>) {
      gl.useProgram(programa);
      gl.bindVertexArray(formato);
      gl.uniformMatrix4fv(localizar("uCamera"), false, matriz);
      for (const [nome, valor] of Object.entries(valores)) {
        if (Array.isArray(valor)) gl.uniform3fv(localizar(nome), valor);
        else gl.uniform1f(localizar(nome), valor);
      }
    },
    liberar() {
      gl.deleteBuffer(buffer);
      gl.deleteVertexArray(formato);
      gl.deleteProgram(programa);
    },
  };
}

/** O cálculo do terreno leva centenas de milissegundos; fora da página, não trava a rolagem. */
export function prepararTerreno(
  telaPequena: boolean
): Promise<GeometriaTerreno> {
  const trabalhador = new Worker(
    new URL("./terreno.worker.ts", import.meta.url),
    { type: "module" }
  );
  return new Promise<GeometriaTerreno>((resolver, rejeitar) => {
    trabalhador.onmessage = ({ data }: MessageEvent<GeometriaTerreno>) =>
      resolver(data);
    trabalhador.onerror = rejeitar;
    trabalhador.postMessage(telaPequena);
  }).finally(() => trabalhador.terminate());
}

/**
 * Desenha a cena conforme a rolagem e devolve a função que a encerra.
 * Lança erro quando o navegador não oferece WebGL 2.
 */
export function iniciarCena({
  secao,
  palco,
  tela,
  terreno,
  telaPequena,
  aoProgredir,
}: ElementosCena): () => void {
  const gl = tela.getContext("webgl2", {
    alpha: false,
    antialias: true,
    stencil: true,
  });
  if (!gl) throw new Error("WebGL 2 indisponível.");

  const nuvem = criarCamada(gl, PROGRAMA_NUVEM, terreno.nuvem);
  const malha = criarCamada(gl, PROGRAMA_MALHA, terreno.malha);
  const volumes = criarCamada(gl, PROGRAMA_VOLUMES, terreno.volumes);
  const planta = criarCamada(gl, PROGRAMA_PLANTA, terreno.planta);
  const feixe = criarCamada(gl, PROGRAMA_FEIXE, VERTICES_FEIXE);
  const verticesEdificios = volumes.vertices - terreno.verticesDrone;
  const menosMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");

  let progresso: number | null = null;
  let instanteAnterior = 0;
  let idQuadro = 0;

  const lerRolagem = () => {
    const topoPalco = parseFloat(getComputedStyle(palco).top) || 0;
    const percurso = secao.offsetHeight - palco.offsetHeight;
    return limitar(
      (topoPalco - secao.getBoundingClientRect().top) / percurso
    );
  };

  const desenhar = (instante: number) => {
    const intervalo = Math.min(0.05, (instante - instanteAnterior) / 1000);
    instanteAnterior = instante;
    const parada = menosMovimento.matches;
    const destino = parada ? calcularQuadroParado(lerRolagem()) : lerRolagem();
    progresso =
      progresso === null || parada
        ? destino
        : progresso + (destino - progresso) * (1 - Math.exp(-intervalo * 7));

    const p = progresso;
    const segundos = parada ? 0 : instante / 1000;
    const varredura = misturar(
      INICIO_VARREDURA,
      FIM_VARREDURA,
      limitar((p - 0.07) / 0.25)
    );
    const frenteMalha = misturar(MALHA_OCULTA, 82, suavizar(0.4, 0.54, p));
    const plano = suavizar(0.585, 0.68, p);
    const claro = suavizar(0.575, 0.64, p);
    const desenho = suavizar(0.65, 0.79, p) * 1.01;
    const drone = [varredura, 19 + Math.sin(segundos * 1.3) * 0.35, -2];
    const droneVoando =
      varredura > INICIO_VARREDURA && varredura < FIM_VARREDURA;
    const oscilacao =
      Math.sin(segundos * 0.35) *
      1.4 *
      (1 - suavizar(0.6, 0.66, p) + suavizar(0.84, 0.95, p));
    const { matriz, foco } = calcularCamera(
      p,
      tela.width / tela.height,
      oscilacao
    );
    const valores = {
      uVarredura: varredura,
      uMalha: frenteMalha,
      uPlano: plano,
      uClaro: claro,
      uDesenho: desenho,
      uAlturaVizinhos: 1 - plano + suavizar(0.83, 0.93, p) * 0.85,
      uObra: limitar((p - 0.84) / 0.12),
      uVegetacao: suavizar(0.4, 0.52, p),
      uSoRua: suavizar(0.66, 0.7, p),
      uSombra: 0,
      uDrone: drone,
      uGiroHelice: segundos * 26,
      uTamanhoPonto: ((foco * tela.height) / 2) * (telaPequena ? 0.27 : 0.2),
    };

    const fundo = FUNDO_ESCURO.map((canal, indice) =>
      Math.round(misturar(canal, FUNDO_CLARO[indice], claro))
    );
    palco.style.setProperty("--fundo-cena", `rgb(${fundo.join(" ")})`);
    palco.style.setProperty("--progresso-cena", p.toFixed(4));
    gl.clearColor(fundo[0] / 255, fundo[1] / 255, fundo[2] / 255, 1);
    gl.clear(
      gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT
    );

    const malhaVisivel = frenteMalha > MALHA_OCULTA;
    if (malhaVisivel) {
      malha.ativar(matriz, valores);
      gl.drawArrays(gl.TRIANGLES, 0, malha.vertices);
    }
    if (desenho > 0) {
      planta.ativar(matriz, valores);
      gl.disable(gl.DEPTH_TEST);
      gl.drawArrays(gl.TRIANGLES, 0, planta.vertices);
      gl.enable(gl.DEPTH_TEST);
    }
    if (p > 0.82) {
      // O estêncil impede que sombras sobrepostas escureçam duas vezes.
      volumes.ativar(matriz, { ...valores, uSombra: 1 });
      gl.enable(gl.STENCIL_TEST);
      gl.stencilFunc(gl.EQUAL, 0, 255);
      gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR);
      gl.depthMask(false);
      gl.drawArrays(gl.TRIANGLES, 0, verticesEdificios);
      gl.depthMask(true);
      gl.disable(gl.STENCIL_TEST);
    }
    volumes.ativar(matriz, valores);
    if (malhaVisivel) gl.drawArrays(gl.TRIANGLES, 0, verticesEdificios);
    if (droneVoando) {
      gl.drawArrays(gl.TRIANGLES, verticesEdificios, terreno.verticesDrone);
    }
    if (p < 0.56) {
      nuvem.ativar(matriz, valores);
      gl.drawArrays(gl.POINTS, 0, nuvem.vertices);
    }
    if (droneVoando) {
      feixe.ativar(matriz, valores);
      gl.depthMask(false);
      gl.drawArrays(gl.TRIANGLES, 0, feixe.vertices);
      gl.depthMask(true);
    }

    aoProgredir(p);
    idQuadro = requestAnimationFrame(desenhar);
  };

  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  const observadorTamanho = new ResizeObserver(() => {
    const densidadeTela = Math.min(window.devicePixelRatio, 2);
    tela.width = Math.max(1, tela.clientWidth * densidadeTela);
    tela.height = Math.max(1, tela.clientHeight * densidadeTela);
    gl.viewport(0, 0, tela.width, tela.height);
  });
  observadorTamanho.observe(tela);

  const observadorVisibilidade = new IntersectionObserver(([entrada]) => {
    cancelAnimationFrame(idQuadro);
    if (entrada.isIntersecting) idQuadro = requestAnimationFrame(desenhar);
  });
  observadorVisibilidade.observe(palco);

  return () => {
    cancelAnimationFrame(idQuadro);
    observadorTamanho.disconnect();
    observadorVisibilidade.disconnect();
    for (const camada of [nuvem, malha, volumes, planta, feixe]) {
      camada.liberar();
    }
  };
}
