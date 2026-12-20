"use client";

import { useEffect, useRef, useState } from "react";
import { CONTEUDO_INICIO } from "@/content/paginas/inicio";
import { calcularEstadoCena, INICIOS_ETAPAS } from "@/lib/cena-terreno/etapas";
import type { Andamento, MotorCena } from "@/lib/cena-terreno/motor";
import { cn } from "@/lib/estilos";

export function SecaoCenaTerreno() {
  const { titulo, etapas, rotuloRepetir } = CONTEUDO_INICIO.cenaTerreno;
  const palcoRef = useRef<HTMLElement>(null);
  const telaRef = useRef<HTMLCanvasElement>(null);
  const motorRef = useRef<MotorCena>(null);
  const [cenaDisponivel, setCenaDisponivel] = useState(true);
  const [estado, setEstado] = useState(() => calcularEstadoCena(0));
  const [parada, setParada] = useState(false);

  useEffect(() => {
    const palco = palcoRef.current;
    const tela = telaRef.current;
    if (!palco || !tela) return;

    let desmontada = false;

    const aoProgredir = (progresso: number, andamento: Andamento) => {
      const novo = calcularEstadoCena(progresso);
      // No salto entre etapas, os textos do caminho só piscariam.
      if (andamento === "saltando") novo.falaAtiva = -1;
      setParada(andamento === "parada");
      setEstado((atual) =>
        atual.falaAtiva === novo.falaAtiva &&
        atual.falasEncerradas === novo.falasEncerradas &&
        atual.etapaAtual === novo.etapaAtual &&
        atual.fundoClaro === novo.fundoClaro
          ? atual
          : novo
      );
    };

    // A cena só é baixada e montada quando a pessoa se aproxima dela.
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting) return;
        observador.disconnect();
        import("@/lib/cena-terreno/motor")
          .then(async ({ iniciarCena, prepararTerreno }) => {
            const telaPequena = window.innerWidth < 768;
            const terreno = await prepararTerreno(telaPequena);
            if (desmontada) return;
            motorRef.current = iniciarCena({
              palco,
              tela,
              terreno,
              telaPequena,
              aoProgredir,
            });
          })
          .catch(() => setCenaDisponivel(false));
      },
      { rootMargin: "50% 0px" }
    );
    observador.observe(palco);

    return () => {
      desmontada = true;
      observador.disconnect();
      motorRef.current?.encerrar();
      motorRef.current = null;
    };
  }, []);

  if (!cenaDisponivel) {
    const ultimaEtapa = etapas[etapas.length - 1];
    return (
      <section className="bg-cobalto">
        <div className="max-w-7xl mx-auto px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <h2 className="max-w-[680px] titulo1 text-white">
            {ultimaEtapa.titulo}
          </h2>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={palcoRef}
      aria-labelledby="cena-terreno-titulo"
      className={cn(
        "cena-palco relative overflow-hidden h-[calc(100svh-73px)] min-h-[420px] bg-tinta transition-colors duration-300 landscape:max-h-[860px]",
        estado.fundoClaro ? "text-tinta" : "text-white"
      )}
    >
      <h2 id="cena-terreno-titulo" className="sr-only">
        {titulo}
      </h2>
      <canvas
        ref={telaRef}
        aria-hidden="true"
        className="absolute inset-0 block w-full h-full"
      />
      <div aria-hidden="true" className="cena-veu absolute inset-0" />

      <div className="relative max-w-7xl h-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative h-full">
          {etapas.map((etapa, indice) => {
            const ativa = estado.falaAtiva === indice;
            const encerrada = indice < estado.falasEncerradas;
            return (
              <div
                key={etapa.rotulo}
                className={cn(
                  "absolute inset-x-0 top-10 max-w-[480px] transition-[opacity,translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none landscape:top-1/2",
                  ativa
                    ? "opacity-100 translate-y-0 landscape:-translate-y-1/2"
                    : "opacity-0 pointer-events-none",
                  !ativa &&
                    (encerrada
                      ? "-translate-y-6 landscape:translate-y-[calc(-50%-1.5rem)]"
                      : "translate-y-6 landscape:translate-y-[calc(-50%+1.5rem)]")
                )}
              >
                <h3 className="titulo1">{etapa.titulo}</h3>
                <p className="mt-3 corpoDestaque md:mt-4">{etapa.texto}</p>
              </div>
            );
          })}

          <div className="absolute inset-x-0 bottom-20 md:bottom-6">
            <button
              type="button"
              onClick={() => motorRef.current?.repetir()}
              className={cn(
                "block min-h-11 mb-1 ml-auto botaoPequeno underline decoration-current/50 underline-offset-4 cursor-pointer transition-[opacity,visibility] duration-300 hover:decoration-current focus-visible:outline-current motion-reduce:hidden",
                !parada && "invisible opacity-0"
              )}
            >
              {rotuloRepetir}
            </button>
            <ol className="grid grid-cols-5 gap-1.5 md:gap-3">
              {etapas.map((etapa, indice) => {
                const inicio = INICIOS_ETAPAS[indice];
                const duracao = (INICIOS_ETAPAS[indice + 1] ?? 1) - inicio;
                const atual = estado.etapaAtual === indice;
                return (
                  <li key={etapa.rotulo}>
                    <button
                      type="button"
                      aria-current={atual ? "step" : undefined}
                      onClick={() => motorRef.current?.irPara(indice)}
                      className={cn(
                        "block w-full min-h-11 text-left text-[0.75rem] font-semibold cursor-pointer transition-opacity duration-300 hover:opacity-100 focus-visible:outline-current md:text-sm",
                        atual ? "opacity-100" : "opacity-70"
                      )}
                    >
                      <span className="relative block h-0.5 mb-2.5 bg-current/25">
                        <span
                          className="absolute inset-0 origin-left bg-campo"
                          style={{
                            transform: `scaleX(clamp(0, (var(--progresso-cena) - ${inicio}) / ${duracao}, 1))`,
                          }}
                        />
                      </span>
                      {etapa.rotulo}
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
