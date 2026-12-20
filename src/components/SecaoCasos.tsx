"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react";
import type { CasoRegularizacao, IdCaso } from "@/content/catalogo/servicos";
import { CONTEUDO_INICIO } from "@/content/paginas/inicio";
import type { Motor } from "@/lib/casos-imovel/motor";
import { cn } from "@/lib/estilos";

interface PropriedadesSecaoCasos {
  casos: CasoRegularizacao[];
}

export function SecaoCasos({ casos }: PropriedadesSecaoCasos) {
  const { titulo, introducao, historias, rotuloRepetir, observacao } =
    CONTEUDO_INICIO.casos;
  const palcoRef = useRef<HTMLDivElement>(null);
  const telaRef = useRef<HTMLCanvasElement>(null);
  const motorRef = useRef<Motor>(null);
  const casoAtivoRef = useRef<IdCaso>(casos[0].id);
  const [casoAtivo, setCasoAtivo] = useState<IdCaso>(casos[0].id);
  const [etapaAtual, setEtapaAtual] = useState(0);
  const [animacaoDisponivel, setAnimacaoDisponivel] = useState(true);

  const { etapas } = historias[casoAtivo];
  const posicaoAtiva = casos.findIndex(({ id }) => id === casoAtivo);

  useEffect(() => {
    const palco = palcoRef.current;
    const tela = telaRef.current;
    if (!palco || !tela) return;

    let desmontada = false;

    // A animação só é baixada quando a pessoa se aproxima dela.
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting) return;
        observador.disconnect();
        import("@/lib/casos-imovel/motor")
          .then(({ iniciarMotor }) => {
            if (desmontada) return;
            motorRef.current = iniciarMotor({
              palco,
              tela,
              casoInicial: casoAtivoRef.current,
              aoMudarEtapa: setEtapaAtual,
            });
          })
          .catch(() => setAnimacaoDisponivel(false));
      },
      { rootMargin: "100% 0px" }
    );
    observador.observe(palco);

    return () => {
      desmontada = true;
      observador.disconnect();
      motorRef.current?.encerrar();
      motorRef.current = null;
    };
  }, []);

  const escolher = (id: IdCaso, botao: HTMLButtonElement) => {
    if (id === casoAtivo) return;
    const posicaoAntes = botao.getBoundingClientRect().top;
    casoAtivoRef.current = id;
    flushSync(() => {
      setCasoAtivo(id);
      setEtapaAtual(0);
    });
    // No celular a maquete muda de lugar na lista: mantém o item tocado onde estava.
    window.scrollBy(0, botao.getBoundingClientRect().top - posicaoAntes);
    motorRef.current?.escolher(id);
  };

  const irPara = (etapa: number) => {
    setEtapaAtual(etapa);
    motorRef.current?.irPara(etapa);
  };

  return (
    <section
      aria-labelledby="casos-titulo"
      className="overflow-hidden text-white bg-cobalto"
    >
      <div className="max-w-7xl mx-auto px-4 py-14 sm:px-6 md:py-20 lg:px-8">
        <div className="flex flex-col lg:grid lg:grid-cols-[4.6fr_7.4fr] lg:grid-rows-[repeat(7,auto)_1fr] lg:gap-x-14">
          <div className="pb-6 lg:pb-7">
            <h2 id="casos-titulo" className="titulo2">
              {titulo}
            </h2>
            <p className="max-w-[46ch] mt-3 corpo3 text-azulGelo">
              {introducao}
            </p>
          </div>

          {casos.map(({ id, situacao, destino }, posicao) => {
            const ativo = id === casoAtivo;
            return (
              <div
                key={id}
                style={{ order: posicao * 2 }}
                className="border-t border-white/20 lg:order-none! lg:col-start-1"
              >
                <button
                  type="button"
                  aria-pressed={ativo}
                  onClick={(evento) => escolher(id, evento.currentTarget)}
                  className={cn(
                    "block w-full py-4 text-left titulo5 cursor-pointer transition-colors duration-200 focus-visible:outline-white",
                    ativo
                      ? "pb-1 text-white"
                      : "font-medium text-azulGelo hover:text-white"
                  )}
                >
                  {situacao}
                </button>
                {ativo && (
                  <Link
                    href={destino}
                    className="group inline-block py-2.5 mb-1 corpo3 font-medium text-azulGelo transition-colors duration-200 hover:text-white focus-visible:outline-white"
                  >
                    <span className="underline decoration-white/40 underline-offset-4 group-hover:decoration-white">
                      {historias[id].caminho}
                    </span>
                    <ArrowRightIcon
                      size={16}
                      weight="bold"
                      className="inline-block ml-2 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                )}
              </div>
            );
          })}

          <div
            ref={palcoRef}
            style={{ order: posicaoAtiva * 2 + 1 }}
            className="pt-1 pb-6 lg:order-none! lg:col-start-2 lg:row-start-1 lg:row-end-[-1] lg:p-0 xl:-mr-8 2xl:-mr-16"
          >
            <canvas
              ref={telaRef}
              aria-hidden="true"
              className={cn(
                "block w-[calc(100%+2rem)] h-[min(100vw,480px)] -mx-4 -mb-6 lg:w-[calc(100%+3rem)] lg:h-[604px] lg:-mx-6",
                !animacaoDisponivel && "hidden"
              )}
            />
            <ol className="relative grid grid-cols-4 gap-2.5 lg:gap-3.5">
              {etapas.map(({ nome }, indice) => (
                <li key={nome}>
                  <button
                    type="button"
                    aria-current={indice === etapaAtual ? "step" : undefined}
                    onClick={() => irPara(indice)}
                    className={cn(
                      "block w-full min-h-11 text-left text-[0.75rem] font-semibold cursor-pointer transition-colors duration-200 hover:text-white focus-visible:outline-white lg:text-sm",
                      indice === etapaAtual ? "text-white" : "text-azulGelo"
                    )}
                  >
                    <span className="block h-0.5 mb-2.5 bg-white/25">
                      <span
                        className="block h-full origin-left bg-campo"
                        style={{ transform: `scaleX(var(--etapa-${indice}, 0))` }}
                      />
                    </span>
                    {nome}
                  </button>
                </li>
              ))}
            </ol>
            <div className="flex items-start justify-between min-h-[78px] mt-2 gap-5 lg:min-h-[58px]">
              <p aria-live="polite" className="max-w-[52ch] corpo3">
                {etapas[etapaAtual].fala}
              </p>
              <button
                type="button"
                onClick={() => motorRef.current?.repetir()}
                className="shrink-0 min-h-11 -mt-2.5 botaoPequeno underline decoration-white/50 underline-offset-4 cursor-pointer hover:decoration-white focus-visible:outline-white"
              >
                {rotuloRepetir}
              </button>
            </div>
            <p className="mt-1 text-xs text-azulGelo">{observacao}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
