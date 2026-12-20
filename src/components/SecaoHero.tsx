"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, MotionConfig } from "motion/react";
import { CheckCircleIcon, WhatsappLogoIcon } from "@phosphor-icons/react";
import { montarLinkWhatsApp } from "@/content/site";
import { CONTEUDO_INICIO } from "@/content/paginas/inicio";
import { registrarEvento } from "@/lib/rastreamento";
import { classeBotao } from "@/components/ui/Botao";
import { Selo } from "@/components/ui/Selo";
import { CURVA_ANIMACAO } from "@/lib/animacao";

const CONSULTA_MENOS_MOVIMENTO = "(prefers-reduced-motion: reduce)";

function acompanharPreferencia(avisar: () => void) {
  const consulta = window.matchMedia(CONSULTA_MENOS_MOVIMENTO);
  consulta.addEventListener("change", avisar);
  return () => consulta.removeEventListener("change", avisar);
}

export function SecaoHero() {
  const { hero } = CONTEUDO_INICIO;
  // O servidor não conhece a preferência: a página nasce com o vídeo nos dois lados e só depois troca pela foto.
  const prefereMovimentoReduzido = useSyncExternalStore(
    acompanharPreferencia,
    () => window.matchMedia(CONSULTA_MENOS_MOVIMENTO).matches,
    () => false
  );

  return (
    <section
      id="inicio"
      aria-labelledby="hero-heading"
      className="relative isolate flex flex-col justify-between overflow-hidden min-h-[78svh] bg-tinta lg:min-h-[84svh] lg:max-h-[820px]"
    >
      {/* Vídeo de abertura em loop (ou foto estática em movimento reduzido) */}
      {prefereMovimentoReduzido ? (
        <Image
          src={hero.imagem}
          alt={hero.textoAlternativoImagem}
          fill
          preload
          loading="eager"
          sizes="100vw"
          className="-z-20 object-cover object-[76%_center] sm:object-[72%_center] lg:object-right"
        />
      ) : (
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          poster={hero.imagem}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-20 w-full h-full object-cover object-[76%_center] sm:object-[72%_center] lg:object-right"
        >
          <source src={hero.video} type="video/mp4" />
        </video>
      )}

      {/* Véu fotográfico de contraste direcional para envolver o texto na cena */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-r from-tinta/92 via-tinta/68 to-tinta/20 sm:via-tinta/54 sm:to-tinta/10"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 h-32 bg-gradient-to-t from-tinta/85 to-transparent"
      />

      {/* Bloco principal de apresentação */}
      <div className="flex flex-1 items-center max-w-7xl w-full mx-auto px-4 py-14 sm:px-6 md:py-20 lg:px-8">
        <MotionConfig reducedMotion="user">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: CURVA_ANIMACAO }}
            className="max-w-[760px]"
          >
            <Selo tom="escuro">{hero.sobretitulo}</Selo>

            <h1 id="hero-heading" className="mt-5 titulo1 text-white">
              {hero.titulo}
            </h1>

            <p className="max-w-[600px] mt-4 corpoDestaque text-azulTexto">
              {hero.subtitulo}
            </p>

            <div className="flex flex-col gap-3 mt-8 sm:flex-row">
              <a
                href={montarLinkWhatsApp()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  registrarEvento("whatsapp_click", {
                    location: "home_hero",
                    service: "geral",
                  })
                }
                className={classeBotao({
                  variante: "whatsapp",
                  tamanho: "lg",
                })}
              >
                <WhatsappLogoIcon size={20} weight="fill" aria-hidden="true" />
                <span>{hero.rotuloCtaPrincipal}</span>
              </a>
              <Link
                href="#solucoes"
                className={classeBotao({
                  variante: "contornoClaro",
                  tamanho: "lg",
                })}
              >
                <span>{hero.rotuloCtaSecundario}</span>
              </Link>
            </div>
          </motion.div>
        </MotionConfig>
      </div>

      {/* Base institucional discreta centralizada */}
      <div className="border-t border-white/15 bg-tinta/55 backdrop-blur-xs">
        <div className="max-w-7xl mx-auto px-4 py-3.5 sm:px-6 lg:px-8">
          <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-center">
            {hero.pilares.map((item) => (
              <li
                key={item}
                className="inline-flex items-center gap-2 corpo6 font-medium text-azulGeloClaro"
              >
                <CheckCircleIcon
                  size={15}
                  weight="fill"
                  className="shrink-0 text-azulDestaque"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
