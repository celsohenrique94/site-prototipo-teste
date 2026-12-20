import type { EtapaProcesso } from "@/content/catalogo/servicos";
import type { IdDesenho } from "@/lib/cabecalhos/cena";
import { DesenhoServico } from "@/components/servico/DesenhoServico";

interface PropriedadesSecaoEtapas {
  titulo: string;
  etapas: readonly EtapaProcesso[];
  /** Maquete que avança junto com as etapas. */
  desenho?: IdDesenho;
}

export function SecaoEtapas({
  titulo,
  etapas,
  desenho,
}: PropriedadesSecaoEtapas) {
  return (
    <section className="bg-cobalto text-white">
      <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        {desenho ? (
          <div className="grid grid-cols-1 items-center gap-x-12 gap-y-6 lg:grid-cols-12">
            <h2 className="titulo2 text-white lg:col-span-5">{titulo}</h2>
            <div className="lg:col-span-7">
              <DesenhoServico id={desenho} className="bg-transparent" />
            </div>
          </div>
        ) : (
          <h2 className="titulo2 text-white">{titulo}</h2>
        )}

        <ol className="grid grid-cols-1 gap-8 mt-10 lg:grid-cols-5 lg:gap-6">
          {etapas.map((etapa, indice) => (
            <li
              key={etapa.titulo}
              className="relative grid grid-cols-[3.5rem_1fr] pt-4 border-t border-white/30 lg:block"
            >
              {desenho && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -top-px h-0.5 origin-left bg-campo"
                  style={{ transform: `scaleX(var(--etapa-${indice}, 0))` }}
                />
              )}
              <span
                aria-hidden="true"
                className="text-3xl leading-none font-semibold tracking-tight tabular-nums text-azulNeblina"
              >
                {String(indice + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="titulo5 text-white lg:mt-3">{etapa.titulo}</h3>
                <p className="mt-2 corpo6 text-azulTextoClaro">{etapa.texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
