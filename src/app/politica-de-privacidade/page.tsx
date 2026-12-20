import type { Metadata } from "next";
import { ModeloPaginaJuridica } from "@/components/ModeloPaginaJuridica";
import { IMAGEM_COMPARTILHAMENTO, SEO_PAGINAS } from "@/content/site";
import { CONTEUDO_JURIDICO } from "@/content/paginas/juridico";

export const metadata: Metadata = {
  title: SEO_PAGINAS.privacidade.titulo,
  description: SEO_PAGINAS.privacidade.descricao,
  alternates: { canonical: SEO_PAGINAS.privacidade.canonica },
  openGraph: {
    title: SEO_PAGINAS.privacidade.titulo,
    description: SEO_PAGINAS.privacidade.descricao,
    url: SEO_PAGINAS.privacidade.canonica,
    images: [IMAGEM_COMPARTILHAMENTO],
  },
};

export default function PaginaPoliticaPrivacidade() {
  return <ModeloPaginaJuridica {...CONTEUDO_JURIDICO.privacidade} />;
}
