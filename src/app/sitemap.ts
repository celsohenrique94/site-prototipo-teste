import type { MetadataRoute } from "next";
import { DADOS_SITE } from "@/content/site";
import { LISTA_SERVICOS } from "@/content/catalogo/servicos";

export default function sitemap(): MetadataRoute.Sitemap {
  const rotasEstaticas = [
    "",
    "/servicos",
    "/sobre",
    "/contato",
    "/politica-de-privacidade",
    "/termos",
  ];

  const rotasServicos = LISTA_SERVICOS.map(
    (servico) => `/servicos/${servico.slug}`
  );

  return [...rotasEstaticas, ...rotasServicos].map((rota) => ({
    url: `${DADOS_SITE.urlSite}${rota}`,
    changeFrequency: rota === "" ? "weekly" : "monthly",
    priority: rota === "" ? 1 : rota === "/servicos" ? 0.9 : 0.8,
  }));
}
