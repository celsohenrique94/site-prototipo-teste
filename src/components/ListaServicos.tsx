import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";
import type { RegistroServico } from "@/content/catalogo/servicos";

interface PropriedadesListaServicos {
  servicos: RegistroServico[];
}

export function ListaServicos({ servicos }: PropriedadesListaServicos) {
  return (
    <ul className="border-t-2 border-tinta divide-y divide-tinta/15">
      {servicos.map((servico) => (
        <li key={servico.slug}>
          <Link
            href={`/servicos/${servico.slug}`}
            className="group flex items-center justify-between gap-6 py-6"
          >
            <div>
              <h3 className="titulo3 text-tinta transition-colors duration-150 group-hover:text-cobalto">
                {servico.titulo}
              </h3>
              <p className="mt-1.5 corpo3 text-corpo">
                {servico.descricaoCurta}
              </p>
            </div>
            <ArrowRightIcon
              size={22}
              weight="bold"
              className="shrink-0 text-tinta transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1 group-hover:text-cobalto"
              aria-hidden="true"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
