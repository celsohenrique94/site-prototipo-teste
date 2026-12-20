import { CONTEUDO_INICIO } from "@/content/paginas/inicio";
import { CenaCabecalho } from "@/components/CenaCabecalho";
import { Selo } from "@/components/ui/Selo";

export function SecaoSegmentos() {
  const { segmentos } = CONTEUDO_INICIO;

  return (
    <section
      aria-labelledby="home-segments-heading"
      className="overflow-hidden bg-tinta text-white"
    >
      <div className="relative">
        <div className="relative z-10 max-w-7xl mx-auto px-4 pt-14 pb-4 sm:px-6 md:pt-20 lg:min-h-[clamp(420px,42vw,620px)] lg:px-8">
          <div className="max-w-2xl lg:max-w-[min(400px,34%)]">
            <Selo tom="escuro">{segmentos.sobretitulo}</Selo>
            <h2
              id="home-segments-heading"
              className="mt-3 titulo2 text-white"
            >
              {segmentos.titulo}
            </h2>
            <p className="mt-3 corpo3 text-azulGelo">{segmentos.introducao}</p>
          </div>
        </div>
        <CenaCabecalho id="segmentos" />
      </div>

      <ul className="grid grid-cols-2 gap-x-4 gap-y-6 max-w-7xl mx-auto px-4 pt-6 pb-14 sm:px-6 md:gap-x-8 md:gap-y-8 md:pb-20 lg:grid-cols-4 lg:gap-y-10 lg:px-8">
        {segmentos.itens.map((item, indice) => (
          <li
            key={item.titulo}
            className="relative pt-3 border-t border-white/20 md:pt-5"
          >
            <span
              aria-hidden="true"
              className="absolute inset-x-0 -top-px h-0.5 origin-left bg-campo"
              style={{ transform: `scaleX(var(--etapa-${indice}, 0))` }}
            />
            <h3 className="titulo4 text-white">{item.titulo}</h3>
            <p className="hidden mt-2 corpo6 text-azulGelo md:block">{item.descricao}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
