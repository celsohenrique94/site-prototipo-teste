import type { EtapaProcesso } from "@/content/catalogo/servicos";

interface PropriedadesSecaoEtapas {
  titulo: string;
  etapas: readonly EtapaProcesso[];
}

export function SecaoEtapas({ titulo, etapas }: PropriedadesSecaoEtapas) {
  return (
    <section className="bg-cobalto text-white">
      <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <h2 className="titulo2 text-white">{titulo}</h2>

        <ol className="grid grid-cols-1 gap-8 mt-10 lg:grid-cols-5 lg:gap-6">
          {etapas.map((etapa, indice) => (
            <li
              key={etapa.titulo}
              className="grid grid-cols-[2.5rem_1fr] pt-4 border-t border-white/30 lg:block"
            >
              <span
                aria-hidden="true"
                className="text-sm font-semibold numeroIndicador text-azulGelo"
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
