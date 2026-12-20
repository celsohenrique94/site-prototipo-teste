"use client";

import Image from "next/image";
import Link from "next/link";
import {
  FacebookLogoIcon,
  InstagramLogoIcon,
  WhatsappLogoIcon,
} from "@phosphor-icons/react";
import {
  DADOS_SITE,
  ITENS_NAVEGACAO_PRINCIPAL,
  montarLinkWhatsApp,
  REDES_SOCIAIS,
} from "@/content/site";
import { LISTA_SERVICOS } from "@/content/catalogo/servicos";
import { registrarEvento } from "@/lib/rastreamento";

const ICONES_REDES = [
  {
    nome: "Instagram",
    endereco: REDES_SOCIAIS.instagram,
    Icone: InstagramLogoIcon,
  },
  {
    nome: "Facebook",
    endereco: REDES_SOCIAIS.facebook,
    Icone: FacebookLogoIcon,
  },
];

export function Rodape() {
  const linkWhatsApp = montarLinkWhatsApp();
  const [usuarioEmail, dominioEmail] = DADOS_SITE.email.split("@");

  return (
    <footer className="bg-papel border-t-2 border-tinta">
      <div className="max-w-7xl mx-auto px-4 pt-8 pb-20 sm:px-6 md:py-8 lg:px-8">
        <div className="grid grid-cols-1 gap-7 md:grid-cols-12 md:gap-6">
          {/* Identidade e endereço */}
          <div className="md:col-span-3">
            <Link
              href="/"
              aria-label={`${DADOS_SITE.nomeMarca}, página inicial`}
              className="inline-block"
            >
              <Image
                src={DADOS_SITE.logo}
                alt={DADOS_SITE.textoAlternativoLogo}
                width={201}
                height={40}
                loading="lazy"
                className="w-auto h-10"
              />
            </Link>

            <p className="mt-2.5 corpo6 font-semibold text-tinta">
              {DADOS_SITE.tagline}
            </p>
            <p className="mt-1.5 text-xs leading-5 text-ardosiaClara">
              {DADOS_SITE.endereco.completo} · {DADOS_SITE.horarioAtendimento}
            </p>
          </div>

          {/* Navegação */}
          <div className="md:col-span-2">
            <p className="legendaMonoMedia uppercase tracking-wider text-tinta">
              Navegação
            </p>
            <ul className="flex flex-col mt-2 md:gap-1">
              {ITENS_NAVEGACAO_PRINCIPAL.map((item) => (
                <li key={item.caminho}>
                  <Link
                    href={item.caminho}
                    className="inline-flex items-center min-h-11 py-0.5 corpo6 text-corpo transition-colors duration-150 hover:text-cobalto md:min-h-0"
                  >
                    {item.rotulo}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Serviços em 2 colunas; no tablet, em 1, porque os nomes longos não cabem */}
          <div className="md:col-span-4">
            <p className="legendaMonoMedia uppercase tracking-wider text-tinta">
              Serviços
            </p>
            <ul className="gap-x-4 mt-2 min-[360px]:columns-2 md:columns-1 lg:columns-2">
              {LISTA_SERVICOS.map((servico) => (
                <li key={servico.slug} className="break-inside-avoid md:mb-1">
                  <Link
                    href={`/servicos/${servico.slug}`}
                    className="inline-flex items-center min-h-11 py-0.5 corpo6 text-corpo transition-colors duration-150 hover:text-cobalto md:min-h-0"
                  >
                    {servico.titulo}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contato direto */}
          <div className="md:col-span-3">
            <p className="legendaMonoMedia uppercase tracking-wider text-tinta">
              Contato
            </p>
            <ul className="flex flex-col mt-2 md:gap-1">
              <li>
                <a
                  href={linkWhatsApp}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    registrarEvento("whatsapp_click", {
                      location: "footer",
                      service: "geral",
                    })
                  }
                  className="inline-flex items-center gap-2 min-h-11 py-0.5 corpo6 font-semibold text-tinta transition-colors duration-150 hover:text-cobalto md:min-h-0"
                >
                  <WhatsappLogoIcon
                    size={20}
                    aria-label="WhatsApp"
                    className="shrink-0"
                  />
                  {DADOS_SITE.telefoneWhatsAppExibicao}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${DADOS_SITE.email}`}
                  className="inline-flex items-center min-h-11 py-0.5 text-sm font-medium text-cobalto transition-colors duration-150 hover:text-tinta md:min-h-0"
                >
                  {/* No tablet o e-mail não cabe em uma linha: só pode quebrar depois do @. */}
                  <span>
                    {usuarioEmail}@<wbr />
                    {dominioEmail}
                  </span>
                </a>
              </li>
            </ul>
            <ul className="flex -ml-2 text-tinta md:mt-1 md:-ml-1.5">
              {ICONES_REDES.map(({ nome, endereco, Icone }) => (
                <li key={nome}>
                  {endereco ? (
                    <a
                      href={endereco}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${nome} da Quadrat`}
                      className="flex items-center justify-center size-11 transition-colors duration-150 hover:text-cobalto md:size-10"
                    >
                      <Icone size={28} aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="flex items-center justify-center size-11 md:size-10">
                      <Icone size={28} aria-hidden="true" />
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-2 mt-6 pt-4 border-t border-tinta/15 sm:flex-row sm:items-center">
          <p className="legendaMono text-ardosiaClara">
            © 2026 {DADOS_SITE.razaoSocial} · CNPJ&nbsp;{DADOS_SITE.cnpj}
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 legendaMono text-ardosiaClara">
            <Link
              href="/politica-de-privacidade"
              className="inline-flex items-center min-h-11 transition-colors duration-150 hover:text-tinta md:min-h-0"
            >
              Privacidade
            </Link>
            <Link
              href="/termos"
              className="inline-flex items-center min-h-11 transition-colors duration-150 hover:text-tinta md:min-h-0"
            >
              Termos de Uso
            </Link>
            <span className="text-cobalto">
              {DADOS_SITE.endereco.cidade}, {DADOS_SITE.endereco.estado}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
