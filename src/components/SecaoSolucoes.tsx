"use client";

import { useState } from "react";
import Link from "next/link";
import { useReducedMotion } from "motion/react";
import { ArrowRightIcon } from "@phosphor-icons/react";
import { CONTEUDO_INICIO } from "@/content/paginas/inicio";
import type { RegistroServico } from "@/content/catalogo/servicos";
import { Selo } from "@/components/ui/Selo";
import { classeBotao } from "@/components/ui/Botao";
import { SeletorSolucoes } from "@/components/solucoes/SeletorSolucoes";
import { PainelVisualSolucoes } from "@/components/solucoes/PainelVisualSolucoes";

interface PropriedadesSecaoSolucoes {
  servicos: RegistroServico[];
}

export function SecaoSolucoes({ servicos }: PropriedadesSecaoSolucoes) {
  const [slugSelecionado, setSlugSelecionado] = useState<string>(
    servicos[0]?.slug ?? ""
  );
  const prefereMovimentoReduzido = useReducedMotion();

  const servicoAtivo =
    servicos.find((item) => item.slug === slugSelecionado) ?? servicos[0];

  if (!servicoAtivo) return null;

  return (
    <section
      id="solucoes"
      aria-labelledby="home-solutions-heading"
      className="bg-white"
    >
      <div className="max-w-7xl mx-auto px-4 py-14 sm:px-6 md:py-20 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <Selo tom="azul">{CONTEUDO_INICIO.secaoSolucoes.sobretitulo}</Selo>
            <h2
              id="home-solutions-heading"
              className="mt-3 titulo2 text-tinta"
            >
              {CONTEUDO_INICIO.secaoSolucoes.titulo}
            </h2>
            <p className="mt-2.5 corpo3 text-corpo">
              {CONTEUDO_INICIO.secaoSolucoes.introducao}
            </p>
          </div>

          <Link
            href="/servicos"
            className={classeBotao({
              variante: "secundario",
              tamanho: "sm",
              className: "shrink-0",
            })}
          >
            <span>{CONTEUDO_INICIO.secaoSolucoes.rotuloVerTodos}</span>
            <ArrowRightIcon size={16} weight="bold" aria-hidden="true" />
          </Link>
        </div>

        {/* Explorador interativo dos serviços */}
        <div className="grid grid-cols-1 gap-8 mt-10 lg:grid-cols-12 lg:gap-0 lg:items-stretch">
          <SeletorSolucoes
            servicos={servicos}
            servicoAtivo={servicoAtivo}
            aoSelecionar={setSlugSelecionado}
            prefereMovimentoReduzido={prefereMovimentoReduzido}
          />

          <PainelVisualSolucoes
            servicos={servicos}
            servicoAtivo={servicoAtivo}
            prefereMovimentoReduzido={prefereMovimentoReduzido}
          />
        </div>
      </div>
    </section>
  );
}
