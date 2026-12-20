import type { Metadata } from "next";
import { SecaoHero } from "@/components/SecaoHero";
import { SecaoApresentacao } from "@/components/SecaoApresentacao";
import { SecaoCenaTerreno } from "@/components/SecaoCenaTerreno";
import { SecaoSolucoes } from "@/components/SecaoSolucoes";
import { SecaoCasos } from "@/components/SecaoCasos";
import { SecaoSegmentos } from "@/components/SecaoSegmentos";
import { SecaoPorQue } from "@/components/SecaoPorQue";
import { SecaoCtaFinal } from "@/components/SecaoCtaFinal";
import {
  LISTA_SERVICOS,
  listarCasosRegularizacao,
} from "@/content/catalogo/servicos";
import {
  DADOS_SITE,
  IMAGEM_COMPARTILHAMENTO,
  SEO_PAGINAS,
} from "@/content/site";

export const metadata: Metadata = {
  title: SEO_PAGINAS.inicio.titulo,
  description: SEO_PAGINAS.inicio.descricao,
  alternates: { canonical: SEO_PAGINAS.inicio.canonica },
  openGraph: {
    title: SEO_PAGINAS.inicio.titulo,
    description: SEO_PAGINAS.inicio.descricao,
    url: SEO_PAGINAS.inicio.canonica,
    images: [IMAGEM_COMPARTILHAMENTO],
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

      {/* 2. Apresentação da empresa e números */}
      <SecaoApresentacao />

      {/* 3. Cena animada: do terreno medido à obra */}
      <SecaoCenaTerreno />

      {/* 4. Explorador interativo dos serviços */}
      <SecaoSolucoes servicos={LISTA_SERVICOS} />

      {/* 5. Motivos para contratar a Quadrat */}
      <SecaoPorQue />

      {/* 6. Situações de regularização em maquete animada */}
      <SecaoCasos casos={listarCasosRegularizacao()} />

      {/* 7. Segmentos atendidos em fundo escuro de alto contraste */}
      <SecaoSegmentos />

      {/* 8. Chamada final */}
      <SecaoCtaFinal origemRastreamento="home_final_cta" />
    </main>
  );
}
