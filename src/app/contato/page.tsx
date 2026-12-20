import type { Metadata } from "next";
import {
  ArrowUpRightIcon,
  MapPinIcon,
  WhatsappLogoIcon,
} from "@phosphor-icons/react/dist/ssr";
import { CabecalhoPagina } from "@/components/CabecalhoPagina";
import { FormularioOrcamento } from "@/components/FormularioOrcamento";
import { AcordeaoPerguntas } from "@/components/AcordeaoPerguntas";
import { Selo } from "@/components/ui/Selo";
import { classeBotao } from "@/components/ui/Botao";
import {
  CHAMADA_ORCAMENTO,
  DADOS_SITE,
  IMAGEM_COMPARTILHAMENTO,
  SEO_PAGINAS,
  montarLinkWhatsApp,
} from "@/content/site";
import { CONTEUDO_CONTATO } from "@/content/paginas/contato";

export const metadata: Metadata = {
  title: SEO_PAGINAS.contato.titulo,
  description: SEO_PAGINAS.contato.descricao,
  alternates: { canonical: SEO_PAGINAS.contato.canonica },
  openGraph: {
    title: SEO_PAGINAS.contato.titulo,
    description: SEO_PAGINAS.contato.descricao,
    url: SEO_PAGINAS.contato.canonica,
    images: [IMAGEM_COMPARTILHAMENTO],
  },
};

export default function PaginaContato() {
  return (
    <main id="conteudo-principal" className="bg-white">
      <CabecalhoPagina
        itensTrilha={[
          { rotulo: "Início", caminho: "/" },
          { rotulo: "Contato" },
        ]}
        titulo={CHAMADA_ORCAMENTO.titulo}
        introducao={CHAMADA_ORCAMENTO.descricao}
        cena="contato"
      />

      {/* Canais e Formulário */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 md:py-16 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="flex flex-col gap-6 pt-5 border-t-2 border-tinta lg:col-span-5">
                <div>
                  <h2 className="titulo3 text-tinta">Canais diretos</h2>
                  <p className="mt-1.5 corpo6 text-corpo">
                    Atendimento imediato por WhatsApp ou e-mail comercial.
                  </p>

                  <a
                    href={montarLinkWhatsApp()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={classeBotao({
                      variante: "whatsapp",
                      tamanho: "md",
                      className: "w-full mt-5 sm:w-auto",
                    })}
                  >
                    <WhatsappLogoIcon
                      size={20}
                      weight="fill"
                      aria-hidden="true"
                    />
                    <span>Falar pelo WhatsApp</span>
                    <ArrowUpRightIcon
                      size={18}
                      weight="bold"
                      aria-hidden="true"
                    />
                  </a>
                </div>

                <dl className="border-t border-tinta/20 divide-y divide-tinta/15">
                  <div className="py-3.5">
                    <dt className="legendaMonoMedia uppercase tracking-wider text-ardosiaClara">
                      WhatsApp
                    </dt>
                    <dd className="mt-1 subtitulo3 text-tinta">
                      <a
                        href={montarLinkWhatsApp()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center min-h-11 text-tinta transition-colors duration-150 hover:text-cobalto"
                      >
                        {DADOS_SITE.telefoneWhatsAppExibicao}
                      </a>
                    </dd>
                  </div>

                  <div className="py-3.5">
                    <dt className="legendaMonoMedia uppercase tracking-wider text-ardosiaClara">
                      E-mail
                    </dt>
                    <dd className="mt-1 subtitulo3 text-tinta">
                      <a
                        href={`mailto:${DADOS_SITE.email}`}
                        className="inline-flex items-center min-h-11 text-tinta transition-colors duration-150 hover:text-cobalto"
                      >
                        {DADOS_SITE.email}
                      </a>
                    </dd>
                  </div>

                  <div className="py-3.5">
                    <dt className="legendaMonoMedia uppercase tracking-wider text-ardosiaClara">
                      Endereço
                    </dt>
                    <dd className="mt-1 corpo6 font-medium text-tinta">
                      {DADOS_SITE.endereco.completo}
                    </dd>
                    <dd className="mt-2">
                      <a
                        href={DADOS_SITE.endereco.urlGoogleMaps}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 min-h-10 botaoPequeno text-cobalto underline underline-offset-4 transition-colors duration-150 hover:text-tinta"
                      >
                        <MapPinIcon
                          size={16}
                          weight="bold"
                          aria-hidden="true"
                        />
                        <span>Abrir no Google Maps</span>
                        <ArrowUpRightIcon
                          size={14}
                          weight="bold"
                          aria-hidden="true"
                        />
                      </a>
                    </dd>
                  </div>

                  <div className="pt-3.5">
                    <dt className="legendaMonoMedia uppercase tracking-wider text-ardosiaClara">
                      Horário de atendimento
                    </dt>
                    <dd className="mt-1 corpo6 font-medium text-tinta">
                      {DADOS_SITE.horarioAtendimento}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="lg:col-span-7">
                <FormularioOrcamento />
              </div>
            </div>
        </div>
      </section>

      {/* Perguntas frequentes completas */}
      <section
        id="faq"
        aria-labelledby="contact-faq-heading"
        className="scroll-mt-24 bg-papel"
      >
        <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 md:py-16 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <Selo tom="azul">Central de dúvidas</Selo>
              <h2
                id="contact-faq-heading"
                className="mt-3 titulo2 text-tinta"
              >
                {CONTEUDO_CONTATO.tituloPerguntas}
              </h2>
              <p className="mt-3 corpo3 text-corpo">
                {CONTEUDO_CONTATO.introducaoPerguntas}
              </p>
            </div>

            <div className="lg:col-span-8">
              <AcordeaoPerguntas itens={CONTEUDO_CONTATO.perguntas} />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
