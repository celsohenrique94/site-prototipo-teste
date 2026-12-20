import { CONTEUDO_INICIO } from "@/content/paginas/inicio";
import { Selo } from "@/components/ui/Selo";
import { MarcaPrisma } from "@/components/ui/MarcaPrisma";

export function SecaoSegmentos() {
  const { segmentos } = CONTEUDO_INICIO;

  return (
    <section
      aria-labelledby="home-segments-heading"
      className="relative overflow-hidden bg-tinta text-white"
    >
      {/* Assinatura sutil do prisma da Quadrat ao fundo */}
      <MarcaPrisma
        corPrincipal="#1D277A"
        corBarra="#2B389E"
        className="pointer-events-none absolute -right-16 -top-10 w-[440px] opacity-20 select-none"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-14 sm:px-6 md:py-20 lg:px-8">
        <div className="grid grid-cols-1 gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-y-12">
          <div className="max-w-2xl mb-4 md:col-span-2 lg:mb-0">
            <Selo tom="escuro">{segmentos.sobretitulo}</Selo>
            <h2
              id="home-segments-heading"
              className="mt-3 titulo2 text-white"
            >
              {segmentos.titulo}
            </h2>
            <p className="mt-3 corpo3 text-azulGelo">{segmentos.introducao}</p>
          </div>
          {segmentos.itens.map((item) => (
            <div
              key={item.titulo}
              className="pt-5 border-t border-white/20 transition-colors duration-200 hover:border-azulHover"
            >
              <h3 className="titulo4 text-white">{item.titulo}</h3>
              <p className="mt-2 corpo6 text-azulGelo">{item.descricao}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
