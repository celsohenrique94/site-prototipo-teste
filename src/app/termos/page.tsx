import type { Metadata } from "next";
import { ModeloPaginaJuridica } from "@/components/ModeloPaginaJuridica";
import { IMAGEM_COMPARTILHAMENTO, SEO_PAGINAS } from "@/content/site";
import { CONTEUDO_JURIDICO } from "@/content/paginas/juridico";

export const metadata: Metadata = {
  title: SEO_PAGINAS.termos.titulo,
  description: SEO_PAGINAS.termos.descricao,
  alternates: { canonical: SEO_PAGINAS.termos.canonica },
  openGraph: {
    title: SEO_PAGINAS.termos.titulo,
    description: SEO_PAGINAS.termos.descricao,
    url: SEO_PAGINAS.termos.canonica,
    images: [IMAGEM_COMPARTILHAMENTO],
  },
};

export default function PaginaTermosUso() {
  return <ModeloPaginaJuridica {...CONTEUDO_JURIDICO.termos} />;
}
