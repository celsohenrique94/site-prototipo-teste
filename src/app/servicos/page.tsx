import type { Metadata } from "next";
import { CabecalhoPagina } from "@/components/CabecalhoPagina";
import { ListaServicos } from "@/components/ListaServicos";
import { SecaoCtaFinal } from "@/components/SecaoCtaFinal";
import { SEO_PAGINAS } from "@/content/site";
import { GRUPOS_SERVICOS, listarServicosPorGrupo } from "@/content/catalogo/servicos";

export const metadata: Metadata = {
  title: SEO_PAGINAS.servicos.titulo,
  description: SEO_PAGINAS.servicos.descricao,
  alternates: { canonical: SEO_PAGINAS.servicos.canonica },
  openGraph: {
    title: SEO_PAGINAS.servicos.titulo,
    description: SEO_PAGINAS.servicos.descricao,
    url: SEO_PAGINAS.servicos.canonica,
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
        sobretitulo="O que fazemos"
        titulo="Serviços"
        introducao="Medimos, projetamos, aprovamos, construímos e regularizamos. Os serviços podem ser contratados juntos ou separadamente."
      />

      <div className="flex flex-col gap-12 max-w-7xl mx-auto px-4 py-12 sm:px-6 md:gap-16 md:py-16 lg:px-8">
        {GRUPOS_SERVICOS.map((grupo) => (
          <section
            key={grupo.id}
            aria-labelledby={`grupo-${grupo.id}`}
            className="grid grid-cols-1 gap-x-12 gap-y-5 lg:grid-cols-12"
          >
            <h2
              id={`grupo-${grupo.id}`}
              className="titulo4 text-cobalto lg:col-span-4 lg:pt-7"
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
