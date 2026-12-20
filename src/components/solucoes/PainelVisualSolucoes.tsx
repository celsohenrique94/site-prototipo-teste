import Link from "next/link";
import { motion } from "motion/react";
import { CheckIcon } from "@phosphor-icons/react";
import {
  listarDestaques,
  type RegistroServico,
} from "@/content/catalogo/servicos";
import { CenaCabecalho } from "@/components/CenaCabecalho";
import { classeBotao } from "@/components/ui/Botao";
import { CURVA_ANIMACAO } from "@/lib/animacao";

interface PropriedadesPainelVisualSolucoes {
  servicoAtivo: RegistroServico;
}

export function PainelVisualSolucoes({
  servicoAtivo,
}: PropriedadesPainelVisualSolucoes) {
  return (
    <div
      role="tabpanel"
      id={`painel-solucao-${servicoAtivo.slug}`}
      aria-labelledby={`tab-solucao-${servicoAtivo.slug}`}
      className="relative hidden overflow-hidden min-h-[540px] bg-tinta lg:col-span-7 lg:flex lg:flex-col lg:justify-end"
    >
      <CenaCabecalho
        key={servicoAtivo.slug}
        id={servicoAtivo.cena}
        comVeu={false}
        className="flex-1 min-h-0 lg:relative lg:inset-auto"
      />

      {/* Painel editorial chanfrado sobreposto na base */}
      <div className="relative z-10 p-8 pt-0">
        <motion.div
          key={servicoAtivo.slug}
          initial={{ opacity: 0, y: 8 }}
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
                className="flex items-start gap-2 text-sm leading-5 text-azulGeloClaro"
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
