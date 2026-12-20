import type { Metadata } from "next";
import { CabecalhoPagina } from "@/components/CabecalhoPagina";
import { ListaServicos } from "@/components/ListaServicos";
import { SecaoCtaFinal } from "@/components/SecaoCtaFinal";
import { IMAGEM_COMPARTILHAMENTO, SEO_PAGINAS } from "@/content/site";
import { GRUPOS_SERVICOS, listarServicosPorGrupo } from "@/content/catalogo/servicos";

export const metadata: Metadata = {
  title: SEO_PAGINAS.servicos.titulo,
  description: SEO_PAGINAS.servicos.descricao,
  alternates: { canonical: SEO_PAGINAS.servicos.canonica },
  openGraph: {
    title: SEO_PAGINAS.servicos.titulo,
    description: SEO_PAGINAS.servicos.descricao,
    url: SEO_PAGINAS.servicos.canonica,
    images: [IMAGEM_COMPARTILHAMENTO],
  },
};

export default function PaginaServicos() {
  return (
    <main id="conteudo-principal" className="bg-white">
      <CabecalhoPagina
        itensTrilha={[
          { rotulo: "Início", caminho: "/" },
          { rotulo: "Serviços" },
        ]}
        titulo="Serviços"
        introducao="Medimos, projetamos, aprovamos, construímos e regularizamos. Os serviços podem ser contratados juntos ou separadamente."
        cena="servicos"
      >
        <nav
          aria-label="Grupos de serviços"
          className="grid grid-cols-2 max-w-[610px] mt-7 gap-3.5 lg:max-w-[min(610px,50%)] xl:grid-cols-4 xl:mt-10"
        >
          {GRUPOS_SERVICOS.map(({ id, titulo }, indice) => (
            <a
              key={id}
              href={`#grupo-${id}`}
              className="min-h-11 text-[13px] font-semibold underline-offset-4 hover:underline focus-visible:outline-white"
            >
              <span className="block h-0.5 mb-2.5 bg-white/25">
                <span
                  className="block h-full origin-left bg-campo"
                  style={{ transform: `scaleX(var(--etapa-${indice}, 0))` }}
                />
              </span>
              {titulo}
            </a>
          ))}
        </nav>
      </CabecalhoPagina>

      <div className="flex flex-col gap-12 max-w-7xl mx-auto px-4 py-12 sm:px-6 md:gap-16 md:py-16 lg:px-8">
        {GRUPOS_SERVICOS.map((grupo) => (
          <section
            key={grupo.id}
            aria-labelledby={`grupo-${grupo.id}`}
            className="grid grid-cols-1 gap-x-12 gap-y-5 lg:grid-cols-12"
          >
            <h2
              id={`grupo-${grupo.id}`}
              className="scroll-mt-28 titulo4 text-cobalto lg:col-span-4 lg:scroll-mt-20 lg:pt-7"
            >
              {grupo.titulo}
            </h2>
            <div className="lg:col-span-8">
              <ListaServicos servicos={listarServicosPorGrupo(grupo.id)} />
            </div>
          </section>
        ))}
      </div>

      <SecaoCtaFinal origemRastreamento="servicos_index_cta" />
    </main>
  );
}
