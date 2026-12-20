import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";
import { CabecalhoPagina } from "@/components/CabecalhoPagina";
import { QuadroImagem } from "@/components/QuadroImagem";
import { SecaoCtaFinal } from "@/components/SecaoCtaFinal";
import { SecaoEtapas } from "@/components/SecaoEtapas";
import { DesenhoServico } from "@/components/servico/DesenhoServico";
import { Selo } from "@/components/ui/Selo";
import { IMAGEM_COMPARTILHAMENTO, SEO_PAGINAS } from "@/content/site";
import { CONTEUDO_SOBRE } from "@/content/paginas/sobre";

export const metadata: Metadata = {
  title: SEO_PAGINAS.sobre.titulo,
  description: SEO_PAGINAS.sobre.descricao,
  alternates: { canonical: SEO_PAGINAS.sobre.canonica },
  openGraph: {
    title: SEO_PAGINAS.sobre.titulo,
    description: SEO_PAGINAS.sobre.descricao,
    url: SEO_PAGINAS.sobre.canonica,
    images: [IMAGEM_COMPARTILHAMENTO],
  },
};

export default function PaginaSobre() {
  return (
    <main id="conteudo-principal" className="bg-white">
      <CabecalhoPagina
        itensTrilha={[
          { rotulo: "Início", caminho: "/" },
          { rotulo: "Sobre" },
        ]}
        titulo={CONTEUDO_SOBRE.titulo}
        introducao={CONTEUDO_SOBRE.introducao}
        cena="sobre"
      />

      {/* Quem somos */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 md:py-16 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <Selo tom="azul">A empresa</Selo>
              <h2 className="mt-2 titulo2 text-tinta">
                {CONTEUDO_SOBRE.quemSomos.titulo}
              </h2>
            </div>
            <div className="flex flex-col gap-4 lg:col-span-8">
              {CONTEUDO_SOBRE.quemSomos.paragrafos.map((paragrafo, indice) => (
                <p key={indice} className="corpo3 text-corpo">
                  {paragrafo}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Áreas de atuação */}
      <section className="bg-papel">
        <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 md:py-16 lg:px-8">
          <Selo tom="azul">Frentes de atuação</Selo>
          <h2 className="mt-2 titulo2 text-tinta">
            {CONTEUDO_SOBRE.areasAtuacao.titulo}
          </h2>
          <p className="max-w-3xl mt-4 pt-3 corpo3 text-tinta border-t-2 border-tinta">
            {CONTEUDO_SOBRE.areasAtuacao.observacao}
          </p>

          <div className="grid grid-cols-1 gap-x-6 gap-y-10 mt-8 md:grid-cols-3 lg:gap-x-8">
            {CONTEUDO_SOBRE.areasAtuacao.itens.map((area) => (
              <Link
                key={area.titulo}
                href={area.caminho}
                className="group flex flex-col h-full"
              >
                <DesenhoServico id={area.desenho} />
                <div className="grow mt-2 pt-4 border-t-2 border-tinta transition-colors duration-200 group-hover:border-cobalto">
                  <h3 className="titulo4 text-tinta group-hover:text-cobalto">
                    {area.titulo}
                  </h3>
                  <p className="mt-2.5 corpo6 text-corpo">
                    {area.descricao}
                  </p>
                </div>
                <div className="flex items-center min-h-11 mt-3 gap-2">
                  <span className="subtitulo4 text-tinta group-hover:text-cobalto">
                    Conhecer área
                  </span>
                  <ArrowRightIcon
                    size={16}
                    weight="bold"
                    className="text-tinta transition-transform duration-150 group-hover:translate-x-1 group-hover:text-cobalto"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <SecaoEtapas
        titulo={CONTEUDO_SOBRE.processo.titulo}
        etapas={CONTEUDO_SOBRE.processo.etapas}
        desenho={CONTEUDO_SOBRE.processo.desenho}
      />

      {/* Missão, Visão e Valores */}
      <section aria-label="Missão, Visão e Valores" className="bg-white">
        <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 md:py-16 lg:px-8">
          <div className="mb-8">
            <Selo tom="azul">Diretrizes</Selo>
            <h2 className="mt-2 titulo2 text-tinta">
              Missão, visão e valores
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3 lg:gap-10">
            {CONTEUDO_SOBRE.principios.map((principio) => (
              <div
                key={principio.rotulo}
                className="pt-5 border-t-2 border-tinta"
              >
                <p className="legendaMonoMedia uppercase tracking-wider text-cobalto">
                  {principio.rotulo}
                </p>
                <p className="mt-3 titulo5 text-tinta">
                  {principio.texto}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Equipe e presença nacional */}
      <section className="bg-papel">
        <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 md:py-16 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <QuadroImagem
                caminho={CONTEUDO_SOBRE.presencaNacional.imagemEquipe}
                textoAlternativo={
                  CONTEUDO_SOBRE.presencaNacional.textoAlternativoEquipe
                }
                legendaPlaceholder={
                  CONTEUDO_SOBRE.presencaNacional.legendaPlaceholderEquipe
                }
                classeProporcao="aspect-[16/10]"
                tamanhos="(max-width: 1024px) 100vw, 58vw"
                comBorda
              />
            </div>

            <div className="pt-5 border-t-2 border-tinta lg:col-span-5">
              <Selo tom="azul">Alcance operacional</Selo>
              <h2 className="mt-2 titulo3 text-tinta">
                {CONTEUDO_SOBRE.presencaNacional.titulo}
              </h2>
              <p className="mt-3 corpo3 text-corpo">
                {CONTEUDO_SOBRE.presencaNacional.descricao}
              </p>
            </div>
          </div>
        </div>
      </section>

      <SecaoCtaFinal origemRastreamento="sobre_cta" />
    </main>
  );
}
