import { criarMaquete } from "@/lib/casos-imovel/maquete";
import { limitar } from "@/lib/cena-terreno/matematica";
import type { IdCenaCabecalho } from "./cena";
import { CENAS } from "./cenas";

/** Abaixo disso a maquete fica sob o texto; acima, ao lado dele. */
const LARGURA_COM_TEXTO_AO_LADO = 1024;
const LARGURA_MAXIMA_COMPACTA = 540;
const LARGURA_MAXIMA = 1440;

interface OpcoesMotor {
  /** Recebe o andamento das etapas e o movimento do mouse. */
  palco: HTMLElement;
  tela: HTMLCanvasElement;
  id: IdCenaCabecalho;
}

/** Parte da maquete que precisa estar na tela para a animação andar. */
const PARTE_VISIVEL = 0.3;

/** Toca a cena uma vez e para no resultado. Devolve a função que encerra tudo. */
export function iniciarMotor({ palco, tela, id }: OpcoesMotor): () => void {
  const ctx = tela.getContext("2d");
  if (!ctx) throw new Error("Este navegador não desenha em 2D");

  const cena = CENAS[id];
  const maquete = criarMaquete(ctx, getComputedStyle(tela).fontFamily);
  const { camera } = maquete;
  const prefereParado = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let largura = 0;
  let altura = 0;
  let densidade = 1;
  let tempo = prefereParado ? cena.duracao : 0;
  let desvio = 0;
  let desvioDesejado = 0;
  let visivel = false;
  let quadro = 0;
  let ultimoQuadro = 0;

  function ajustarTela() {
    largura = tela.clientWidth;
    altura = tela.clientHeight;
    densidade = Math.min(2, window.devicePixelRatio || 1);
    tela.width = Math.round(largura * densidade);
    tela.height = Math.round(altura * densidade);
  }

  function pintar() {
    if (!largura || !altura) return;
    const compacta = largura < LARGURA_COM_TEXTO_AO_LADO;
    const vista = cena.calcularVista(tempo, compacta);
    const larguraUtil = Math.min(largura, LARGURA_MAXIMA);

    camera.giro = vista.giro + desvio * (vista.soltura ?? 1);
    camera.inclinacao = vista.inclinacao;
    camera.escala =
      (compacta
        ? Math.min(largura, LARGURA_MAXIMA_COMPACTA)
        : larguraUtil * 0.6) / vista.largura;
    camera.centroX = camera.centroY = 0;
    const [focoX, focoY] = maquete.projetar(...vista.foco);
    camera.centroX = largura / 2 + (compacta ? 0 : larguraUtil * 0.27) - focoX;
    camera.centroY = altura / 2 + (vista.descida ?? 0) * camera.escala - focoY;

    maquete.ctx.setTransform(densidade, 0, 0, densidade, 0, 0);
    maquete.ctx.clearRect(0, 0, largura, altura);
    cena.desenhar(maquete, tempo, compacta);

    cena.fins?.forEach((fim, i, fins) => {
      const inicio = i ? fins[i - 1] : 0;
      const progresso = limitar((tempo - inicio) / (fim - inicio));
      palco.style.setProperty(`--etapa-${i}`, progresso.toFixed(4));
    });
  }

  function avancar(agora: number) {
    quadro = 0;
    const segundos = Math.min(0.05, (agora - (ultimoQuadro || agora)) / 1000);
    ultimoQuadro = agora;
    tempo = Math.min(cena.duracao, tempo + segundos);
    desvio += (desvioDesejado - desvio) * Math.min(1, segundos * 5);
    if (Math.abs(desvioDesejado - desvio) < 1e-4) desvio = desvioDesejado;

    pintar();
    if (tempo < cena.duracao || desvio !== desvioDesejado) pedirQuadro();
    else ultimoQuadro = 0;
  }

  function pedirQuadro() {
    if (visivel && !quadro) quadro = requestAnimationFrame(avancar);
  }

  function aoMoverPonteiro(evento: PointerEvent) {
    if (prefereParado || evento.pointerType !== "mouse") return;
    const { left } = tela.getBoundingClientRect();
    desvioDesejado = (limitar((evento.clientX - left) / largura) - 0.5) * 0.14;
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
      visivel = entrada.intersectionRatio >= PARTE_VISIVEL;
      if (visivel) pedirQuadro();
      else {
        cancelAnimationFrame(quadro);
        quadro = 0;
        ultimoQuadro = 0;
      }
    },
    { threshold: PARTE_VISIVEL }
  );

  palco.addEventListener("pointermove", aoMoverPonteiro);
  palco.addEventListener("pointerleave", aoSairPonteiro);
  ajustarTela();
  pintar();
  observadorTamanho.observe(tela);
  observadorVisivel.observe(tela);

  return () => {
    cancelAnimationFrame(quadro);
    observadorTamanho.disconnect();
    observadorVisivel.disconnect();
    palco.removeEventListener("pointermove", aoMoverPonteiro);
    palco.removeEventListener("pointerleave", aoSairPonteiro);
  };
}
