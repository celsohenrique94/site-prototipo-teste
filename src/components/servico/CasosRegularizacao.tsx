import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react";
import type { CasoRegularizacao } from "@/content/catalogo/servicos";

interface PropriedadesCasosRegularizacao {
  casos: CasoRegularizacao[];
}

export function CasosRegularizacao({ casos }: PropriedadesCasosRegularizacao) {
  return (
    <section className="bg-papel">
      <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <h2 className="titulo2 text-tinta">Qual é o seu caso?</h2>

        <ul className="mt-8 border-t-2 border-tinta divide-y divide-tinta/15">
          {casos.map((caso) => (
            <li key={caso.caminho}>
              <Link
                href={caso.destino}
                className="group grid grid-cols-1 items-center gap-x-8 gap-y-2 py-5 md:grid-cols-12"
              >
                <span className="corpoDestaque text-tinta md:col-span-7">
                  {caso.situacao}
                </span>
                <span className="flex items-center justify-between gap-4 subtitulo2 text-cobalto md:col-span-5">
                  {caso.caminho}
                  <ArrowRightIcon
                    size={18}
                    weight="bold"
                    className="shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
