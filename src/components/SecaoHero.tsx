"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, MotionConfig } from "motion/react";
import { CONTEUDO_INICIO } from "@/content/paginas/inicio";
import { BotaoPausa } from "@/components/BotaoPausa";
import { classeBotao } from "@/components/ui/Botao";
import { CURVA_ANIMACAO } from "@/lib/animacao";
import { cn } from "@/lib/estilos";

const CONSULTA_MENOS_MOVIMENTO = "(prefers-reduced-motion: reduce)";
const INTERVALO_FOTOS_MS = 7000;

function acompanharPreferencia(avisar: () => void) {
  const consulta = window.matchMedia(CONSULTA_MENOS_MOVIMENTO);
  consulta.addEventListener("change", avisar);
  return () => consulta.removeEventListener("change", avisar);
}

export function SecaoHero() {
  const { hero } = CONTEUDO_INICIO;
  const [segundaFotoVisivel, setSegundaFotoVisivel] = useState(false);
  const [pausado, setPausado] = useState(false);
  const prefereMovimentoReduzido = useSyncExternalStore(
    acompanharPreferencia,
    () => window.matchMedia(CONSULTA_MENOS_MOVIMENTO).matches,
    () => false
  );
  const alternando = !pausado && !prefereMovimentoReduzido;

  useEffect(() => {
    if (!alternando) return;
    const idIntervalo = window.setInterval(
      () => setSegundaFotoVisivel((visivel) => !visivel),
      INTERVALO_FOTOS_MS
    );
    return () => window.clearInterval(idIntervalo);
  }, [alternando]);

  return (
    <section
      id="inicio"
      aria-labelledby="hero-heading"
      className="relative isolate flex flex-col overflow-hidden min-h-[78svh] bg-tinta lg:min-h-[84svh] lg:max-h-[820px]"
    >
      {/* Fotos em cima com a tela em pé e à direita com ela deitada, para o texto não cobrir o assunto */}
      <div className="absolute inset-x-0 top-0 bottom-56 -z-10 landscape:bottom-0 landscape:left-[34%]">
        {hero.fotos.map((foto, indice) => (
          <Image
            key={foto.imagem}
            src={foto.imagem}
            alt={foto.textoAlternativo}
            fill
            preload={indice === 0}
            loading="eager"
            sizes="(orientation: landscape) 100vw, 100vh"
            className={cn(
              "object-cover transition-opacity duration-[1400ms] ease-in-out",
              foto.enquadramento,
              indice === 1 && !segundaFotoVisivel && "opacity-0"
            )}
          />
        ))}

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-tinta via-tinta/45 via-30% to-tinta/10 to-70% landscape:bg-gradient-to-r landscape:via-tinta/40 landscape:via-35% landscape:to-100%"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 hidden h-32 bg-gradient-to-t from-tinta/85 to-transparent landscape:block"
        />
      </div>

      {/* Bloco principal de apresentação */}
      <div className="flex flex-1 items-end max-w-7xl w-full mx-auto px-4 pt-14 pb-8 sm:px-6 md:pb-12 lg:px-8 landscape:items-center landscape:py-10">
        <MotionConfig reducedMotion="user">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: CURVA_ANIMACAO }}
            className="max-w-[760px]"
          >
            <h1 id="hero-heading" className="titulo1 text-white">
              {hero.titulo}
            </h1>

            <p className="max-w-[600px] mt-4 corpoDestaque text-azulTexto max-lg:landscape:max-w-[46vw]">
              {hero.subtitulo}
            </p>

            <Link
              href="#solucoes"
              className={classeBotao({
                variante: "contornoClaro",
                tamanho: "lg",
                className: "w-full mt-8 sm:w-auto",
              })}
            >
              <span>{hero.rotuloCta}</span>
            </Link>
          </motion.div>
        </MotionConfig>
      </div>

      {!prefereMovimentoReduzido && (
        <BotaoPausa
          pausado={pausado}
          aoAlternar={() => setPausado((valor) => !valor)}
        />
      )}
    </section>
  );
}
