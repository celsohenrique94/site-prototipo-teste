import type { IdCaso } from "@/content/catalogo/servicos";
import { limitar } from "@/lib/cena-terreno/matematica";
import { CENAS } from "./cenas";
import { criarMaquete, type Cena } from "./maquete";

const TOTAL_ETAPAS = 4;
const TOLERANCIA = 1e-3;
const LARGURA_DE_CELULAR = 700;
/** Margem no pé da tela onde só cabe a sombra; não entra no enquadramento. */
const MARGEM_DA_SOMBRA = 24;

/**
 * Etapa em que o instante cai. No limite exato entre duas, vale a que acabou de
 * terminar se a animação parou ali; senão, a que está começando.
 */
export function calcularEtapa(
  fins: Cena["fins"],
  tempo: number,
  parado: boolean
): number {
  const etapa = fins.findIndex((fim) =>
    parado ? tempo <= fim + TOLERANCIA : tempo < fim - TOLERANCIA
  );
  return etapa < 0 ? TOTAL_ETAPAS - 1 : etapa;
}

export function calcularProgressoEtapas(
  fins: Cena["fins"],
  tempo: number
): number[] {
  return fins.map((fim, i) => {
    const inicio = i ? fins[i - 1] : 0;
    return limitar((tempo - inicio) / (fim - inicio));
  });
}

/** Maior escala em que a maquete cabe inteira, em qualquer inclinação, e a altura que sobra. */
export function enquadrar(cena: Cena, largura: number, altura: number) {
  const cosseno = Math.abs(Math.cos(cena.giro));
  const seno = Math.abs(Math.sin(cena.giro));
  const { meiaLargura, meiaProfundidade, alturaReservada } = cena;
  const meiaExtensao = meiaLargura * cosseno + meiaProfundidade * seno;
  const meioFundo = meiaLargura * seno + meiaProfundidade * cosseno;
  const maiorAltura = Math.max(
    ...cena.inclinacoes.map(
      (inclinacao) =>
        2 * meioFundo * Math.sin(inclinacao) +
        alturaReservada * Math.cos(inclinacao) +
        3
    )
  );
  const folga = largura < LARGURA_DE_CELULAR ? 28 : 68;
  const alturaUtil = altura - MARGEM_DA_SOMBRA;
  const escala = Math.min(
    (largura - folga) / (2 * meiaExtensao),
    alturaUtil / maiorAltura
  );
  return { escala, sobra: alturaUtil - escala * maiorAltura };
}

interface OpcoesMotor {
  palco: HTMLElement;
  tela: HTMLCanvasElement;
  casoInicial: IdCaso;
  aoMudarEtapa: (etapa: number) => void;
}

export interface Motor {
  escolher: (caso: IdCaso) => void;
  irPara: (etapa: number) => void;
  repetir: () => void;
  encerrar: () => void;
}

export function iniciarMotor(opcoes: OpcoesMotor): Motor {
  const { palco, tela, casoInicial, aoMudarEtapa } = opcoes;
  const ctx = tela.getContext("2d");
  if (!ctx) throw new Error("Este navegador não desenha em 2D");

  const maquete = criarMaquete(ctx, getComputedStyle(tela).fontFamily);
  const { camera } = maquete;
  const prefereParado = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let cena = CENAS[casoInicial];
  let largura = 0;
  let altura = 0;
  let densidade = 1;
  let descida = 0;
  let tempo = 0;
  let destino = 0;
  let velocidade = 1;
  let desvio = 0;
  let desvioDesejado = 0;
  let etapaMostrada = -1;
  let visivel = false;
  let quadro = 0;
  let ultimoQuadro = 0;

  function ajustarTela() {
    largura = tela.clientWidth;
    altura = tela.clientHeight;
    densidade = Math.min(2, window.devicePixelRatio || 1);
    tela.width = Math.round(largura * densidade);
    tela.height = Math.round(altura * densidade);
    const { escala, sobra } = enquadrar(cena, largura, altura);
    camera.escala = escala;
    camera.margem = largura < LARGURA_DE_CELULAR ? 16 : 24;
    descida = cena.possuiFolha ? sobra / 2 : 0;
  }

  function pintar() {
    if (!largura || !altura) return;
    camera.giro = cena.giro + desvio;
    camera.inclinacao = cena.calcularInclinacao(tempo);
    camera.centroX = largura / 2;
    camera.centroY =
      (altura - MARGEM_DA_SOMBRA) / 2 +
      descida +
      camera.escala *
        (cena.alturaReservada * 0.5 - 1) *
        Math.cos(camera.inclinacao);
    maquete.ctx.setTransform(densidade, 0, 0, densidade, 0, 0);
    maquete.ctx.clearRect(0, 0, largura, altura);
    cena.desenhar(maquete, tempo);

    calcularProgressoEtapas(cena.fins, tempo).forEach((progresso, i) =>
      palco.style.setProperty(`--etapa-${i}`, progresso.toFixed(4))
    );
    const etapa = calcularEtapa(cena.fins, tempo, tempo === destino);
    if (etapa !== etapaMostrada) {
      etapaMostrada = etapa;
      aoMudarEtapa(etapa);
    }
  }

  function avancar(agora: number) {
    quadro = 0;
    const segundos = Math.min(0.05, (agora - (ultimoQuadro || agora)) / 1000);
    ultimoQuadro = agora;

    const falta = destino - tempo;
    const passo = segundos * velocidade;
    tempo = Math.abs(falta) <= passo ? destino : tempo + Math.sign(falta) * passo;
    desvio += (desvioDesejado - desvio) * Math.min(1, segundos * 6);
    if (Math.abs(desvioDesejado - desvio) < 1e-4) desvio = desvioDesejado;

    pintar();
    if (tempo !== destino || desvio !== desvioDesejado) pedirQuadro();
    else ultimoQuadro = 0;
  }

  function pedirQuadro() {
    if (visivel && !quadro) quadro = requestAnimationFrame(avancar);
  }

  function tocar() {
    destino = cena.fins[TOTAL_ETAPAS - 1];
    velocidade = 1;
    tempo = prefereParado ? destino : 0;
    pintar();
    pedirQuadro();
  }

  function irPara(etapa: number) {
    destino = cena.fins[etapa];
    if (prefereParado) tempo = destino;
    velocidade = Math.max(1, Math.abs(destino - tempo) / 1.4);
    pintar();
    pedirQuadro();
  }

  function escolher(caso: IdCaso) {
    cena = CENAS[caso];
    etapaMostrada = -1;
    ajustarTela();
    tocar();
  }

  function aoMoverPonteiro(evento: PointerEvent) {
    if (prefereParado || evento.pointerType !== "mouse") return;
    const { left, width } = tela.getBoundingClientRect();
    desvioDesejado = ((evento.clientX - left) / width - 0.5) * 0.22;
    pedirQuadro();
  }

  function aoSairPonteiro() {
    desvioDesejado = 0;
    pedirQuadro();
  }

  const observadorTamanho = new ResizeObserver(() => {
    ajustarTela();
    pintar();
  });
  const observadorVisivel = new IntersectionObserver(
    ([entrada]) => {
      visivel = entrada.isIntersecting;
      if (visivel) pedirQuadro();
      else {
        cancelAnimationFrame(quadro);
        quadro = 0;
        ultimoQuadro = 0;
      }
    },
    { threshold: 0.35 }
  );

  palco.addEventListener("pointermove", aoMoverPonteiro);
  palco.addEventListener("pointerleave", aoSairPonteiro);
  escolher(casoInicial);
  observadorTamanho.observe(tela);
  observadorVisivel.observe(tela);

  return {
    escolher,
    irPara,
    repetir: tocar,
    encerrar() {
      cancelAnimationFrame(quadro);
      observadorTamanho.disconnect();
      observadorVisivel.disconnect();
      palco.removeEventListener("pointermove", aoMoverPonteiro);
      palco.removeEventListener("pointerleave", aoSairPonteiro);
    },
  };
}
