import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { CheckIcon } from "@phosphor-icons/react";
import {
  listarDestaques,
  type RegistroServico,
} from "@/content/catalogo/servicos";
import { classeBotao } from "@/components/ui/Botao";
import { MarcaPrisma } from "@/components/ui/MarcaPrisma";
import { cn } from "@/lib/estilos";
import { CURVA_ANIMACAO } from "@/lib/animacao";

interface PropriedadesPainelVisualSolucoes {
  servicos: RegistroServico[];
  servicoAtivo: RegistroServico;
  prefereMovimentoReduzido: boolean | null;
}

export function PainelVisualSolucoes({
  servicos,
  servicoAtivo,
  prefereMovimentoReduzido,
}: PropriedadesPainelVisualSolucoes) {
  return (
    <div
      role="tabpanel"
      id={`painel-solucao-${servicoAtivo.slug}`}
      aria-labelledby={`tab-solucao-${servicoAtivo.slug}`}
      className="relative hidden overflow-hidden min-h-[540px] bg-tinta lg:col-span-7 lg:flex lg:flex-col lg:justify-end"
    >
      <MarcaPrisma
        corPrincipal="#1D277A"
        corBarra="#2B389E"
        className="pointer-events-none absolute top-10 left-1/2 w-[420px] -translate-x-1/2 opacity-60 select-none"
      />

      {servicos.map((servico) => {
        const visivel = servico.slug === servicoAtivo.slug;
        if (!servico.imagem) return null;

        return (
          <Image
            key={servico.slug}
            src={servico.imagem.caminho}
            alt={visivel ? servico.imagem.textoAlternativo : ""}
            aria-hidden={!visivel}
            fill
            sizes="58vw"
            className={cn(
              "object-cover object-center transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
              visivel ? "opacity-100" : "opacity-0 pointer-events-none"
            )}
          />
        );
      })}

      {/* Scrim fotográfico para envolver o conteúdo sem apagar a imagem */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-tinta via-tinta/60 to-transparent"
      />

      {/* Painel editorial chanfrado sobreposto na base */}
      <div className="relative z-10 p-8 pt-20">
        <motion.div
          key={servicoAtivo.slug}
          initial={prefereMovimentoReduzido ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: CURVA_ANIMACAO }}
          className="chanfro-quadrat p-6 bg-tinta/92 border-l-4 border-l-cobalto backdrop-blur-xs"
        >
          <h3 className="titulo3 text-white">
            {servicoAtivo.titulo}
          </h3>
          <p className="mt-2.5 corpo6 text-azulTexto">
            {servicoAtivo.apresentacao}
          </p>

          <ul className="grid grid-cols-1 gap-2 mt-4 pt-4 border-t border-white/15 sm:grid-cols-2">
            {listarDestaques(servicoAtivo).map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 text-xs leading-5 text-azulGeloClaro"
              >
                <CheckIcon
                  size={14}
                  weight="bold"
                  className="shrink-0 mt-0.5 text-azulDestaque"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-5">
            <Link
              href={`/servicos/${servicoAtivo.slug}`}
              className={classeBotao({
                variante: "claro",
                tamanho: "sm",
              })}
            >
              <span>Ver detalhes do serviço</span>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
