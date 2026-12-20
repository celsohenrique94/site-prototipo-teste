import type { Metadata } from "next";
import { SecaoHero } from "@/components/SecaoHero";
import { SecaoApresentacao } from "@/components/SecaoApresentacao";
import { SecaoSolucoesTopografia } from "@/components/SecaoSolucoesTopografia";
import { SecaoSegmentos } from "@/components/SecaoSegmentos";
import { SecaoFrotaDestaque } from "@/components/SecaoFrotaDestaque";
import { SecaoCenaTerreno } from "@/components/SecaoCenaTerreno";
import { SecaoCtaFinal } from "@/components/SecaoCtaFinal";
import { CONTEUDO_INICIO } from "@/content/paginas/inicio";
import { listarServicosPorGrupo } from "@/content/catalogo/servicos";
import { listarEquipamentosPorSlugs } from "@/content/catalogo/tecnologia";
import { DADOS_SITE, SEO_PAGINAS } from "@/content/site";

export const metadata: Metadata = {
  title: SEO_PAGINAS.inicio.titulo,
  description: SEO_PAGINAS.inicio.descricao,
  alternates: { canonical: SEO_PAGINAS.inicio.canonica },
  openGraph: {
    title: SEO_PAGINAS.inicio.titulo,
    description: SEO_PAGINAS.inicio.descricao,
    url: SEO_PAGINAS.inicio.canonica,
  },
};

const dadosEstruturadosNegocio = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: DADOS_SITE.nomeMarca,
  url: DADOS_SITE.urlSite,
  telephone: "+55-41-98483-3963",
  email: DADOS_SITE.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: `${DADOS_SITE.endereco.logradouro}, ${DADOS_SITE.endereco.bairro}`,
    addressLocality: DADOS_SITE.endereco.cidade,
    addressRegion: DADOS_SITE.endereco.estado,
    postalCode: "83005-350",
    addressCountry: "BR",
  },
};

export default function PaginaInicial() {
  const servicosTopografia = listarServicosPorGrupo("geotecnologia");
  const servicosIndependentes = listarServicosPorGrupo(
    "engenharia-incorporacao"
  );
  const equipamentosDestaque = listarEquipamentosPorSlugs([
    ...CONTEUDO_INICIO.frotaDestaque.slugsDestaque,
  ]);

  return (
    <main id="conteudo-principal" className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(dadosEstruturadosNegocio),
        }}
      />

      {/* 1. Abertura fotográfica de apresentação */}
      <SecaoHero />

      {/* 2. A Quadrat em campo: foto + credenciais sobrepostas + apresentação */}
      <SecaoApresentacao />

      {/* 3. Explorador interativo de soluções em Topografia */}
      <SecaoSolucoesTopografia
        servicosTopografia={servicosTopografia}
        servicosIndependentes={servicosIndependentes}
      />

      {/* 4. Segmentos atendidos em fundo escuro de alto contraste */}
      <SecaoSegmentos />

      {/* 5. Vitrine fotográfica da frota própria */}
      <SecaoFrotaDestaque equipamentos={equipamentosDestaque} />

      {/* 6. Cena animada: do terreno medido à obra */}
      <SecaoCenaTerreno />

      {/* 7. Chamada final */}
      <SecaoCtaFinal
        titulo={CONTEUDO_INICIO.ctaFinal.titulo}
        descricao={CONTEUDO_INICIO.ctaFinal.descricao}
        rotuloBotao={CONTEUDO_INICIO.ctaFinal.rotuloBotao}
        origemRastreamento="home_final_cta"
      />
    </main>
  );
}
