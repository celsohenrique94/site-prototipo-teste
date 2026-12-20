import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRightIcon, CheckIcon } from "@phosphor-icons/react";
import {
  listarDestaques,
  type RegistroServico,
} from "@/content/catalogo/servicos";
import { classeBotao } from "@/components/ui/Botao";
import { cn } from "@/lib/estilos";
import { CURVA_ANIMACAO } from "@/lib/animacao";

interface PropriedadesSeletorSolucoes {
  servicos: RegistroServico[];
  servicoAtivo: RegistroServico;
  aoSelecionar: (slug: string) => void;
  prefereMovimentoReduzido: boolean | null;
}

export function SeletorSolucoes({
  servicos,
  servicoAtivo,
  aoSelecionar,
  prefereMovimentoReduzido,
}: PropriedadesSeletorSolucoes) {
  return (
    <div
      role="tablist"
      aria-label="Serviços da Quadrat"
      className="flex flex-col border-t-2 border-tinta lg:col-span-5"
    >
      {servicos.map((servico, indice) => {
        const ativo = servico.slug === servicoAtivo.slug;
        const numero = String(indice + 1).padStart(2, "0");

        return (
          <div
            key={servico.slug}
            className="relative border-b border-tinta/15"
          >
            <button
              type="button"
              role="tab"
              id={`tab-solucao-${servico.slug}`}
              aria-selected={ativo}
              aria-controls={`painel-solucao-${servico.slug}`}
              onClick={() => aoSelecionar(servico.slug)}
              className={cn(
                "group relative flex items-center justify-between gap-4 w-full px-4 py-4 text-left transition-colors duration-150 sm:px-5",
                ativo
                  ? "text-white"
                  : "bg-white text-tinta hover:bg-papel"
              )}
            >
              {/* Fundo ativo contínuo e interrompível */}
              {ativo && (
                <motion.span
                  layoutId={
                    prefereMovimentoReduzido
                      ? undefined
                      : "fundo-solucao-ativa"
                  }
                  transition={{
                    duration: 0.24,
                    ease: CURVA_ANIMACAO,
                  }}
                  aria-hidden="true"
                  className="absolute inset-0 -z-0 bg-tinta border-l-4 border-l-cobalto"
                />
              )}

              <div className="relative z-10 flex items-baseline gap-4">
                <span
                  className={cn(
                    "text-sm font-semibold numeroIndicador transition-colors duration-150",
                    ativo ? "text-azulDestaque" : "text-cobalto"
                  )}
                >
                  {numero}
                </span>
                <div>
                  <span className="block titulo5">{servico.titulo}</span>
                  <span
                    className={cn(
                      "block mt-0.5 text-xs leading-5 transition-colors duration-150 sm:text-sm",
                      ativo ? "text-azulGelo" : "text-ardosiaClara"
                    )}
                  >
                    {servico.descricaoCurta}
                  </span>
                </div>
              </div>

              <ArrowRightIcon
                size={18}
                weight="bold"
                aria-hidden="true"
                className={cn(
                  "relative z-10 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  ativo
                    ? "translate-x-1 text-white"
                    : "text-tinta/40 group-hover:translate-x-1 group-hover:text-cobalto"
                )}
              />
            </button>

            {/* Detalhe expandido no mobile */}
            {ativo && (
              <motion.div
                id={`painel-solucao-mobile-${servico.slug}`}
                initial={
                  prefereMovimentoReduzido ? false : { opacity: 0, y: -4 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: CURVA_ANIMACAO }}
                className="p-4 bg-papel lg:hidden"
              >
                {servico.imagem && (
                  <div className="relative overflow-hidden w-full mb-4 aspect-[16/10] bg-tinta">
                    <Image
                      src={servico.imagem.caminho}
                      alt={servico.imagem.textoAlternativo}
                      fill
                      sizes="100vw"
                      className="object-cover object-center"
                    />
                  </div>
                )}
                <p className="corpo6 text-corpo">{servico.apresentacao}</p>
                <ul className="flex flex-col gap-2 mt-4">
                  {listarDestaques(servico).map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-sm text-tinta"
                    >
                      <CheckIcon
                        size={15}
                        weight="bold"
                        className="shrink-0 mt-1 text-cobalto"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/servicos/${servico.slug}`}
                  className={classeBotao({
                    variante: "primario",
                    tamanho: "sm",
                    className: "w-full mt-5",
                  })}
                >
                  <span>Ver detalhes do serviço</span>
                </Link>
              </motion.div>
            )}
          </div>
        );
      })}
    </div>
  );
}
