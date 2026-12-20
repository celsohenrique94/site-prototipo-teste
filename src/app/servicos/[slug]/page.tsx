import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ModeloPaginaServico } from "@/components/ModeloPaginaServico";
import { LISTA_SERVICOS, buscarServicoPorSlug } from "@/content/catalogo/servicos";

interface PropriedadesPaginaDetalheServico {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return LISTA_SERVICOS.map((servico) => ({ slug: servico.slug }));
}

export async function generateMetadata({
  params,
}: PropriedadesPaginaDetalheServico): Promise<Metadata> {
  const { slug } = await params;
  const servico = buscarServicoPorSlug(slug);
  if (!servico) return {};

  const canonica = `/servicos/${servico.slug}`;
  return {
    title: servico.tituloSeo,
    description: servico.descricaoSeo,
    alternates: { canonical: canonica },
    openGraph: {
      title: servico.tituloSeo,
      description: servico.descricaoSeo,
      url: canonica,
      images: servico.imagem
        ? [
            {
              url: servico.imagem.caminho,
              alt: servico.imagem.textoAlternativo,
            },
          ]
        : undefined,
    },
  };
}

export default async function PaginaDetalheServico({
  params,
}: PropriedadesPaginaDetalheServico) {
  const { slug } = await params;
  const servico = buscarServicoPorSlug(slug);

  if (!servico) {
    notFound();
  }

  return <ModeloPaginaServico servico={servico} />;
}
