export const DADOS_SITE = {
  nomeMarca: "Quadrat Engenharia e Topografia",
  razaoSocial: "Quadrat Incorporação e Geotecnologias Ltda",
  cnpj: "45.905.226/0001-70",
  tagline: "Precisão que transforma dados em decisões.",
  urlSite: "https://quadratengenharia.com",
  logo: "/images/logo-quadrat-horizontal.svg",
  textoAlternativoLogo: "Logo Quadrat Engenharia e Topografia",
  numeroWhatsApp: "5541984833963",
  telefoneWhatsAppExibicao: "+55 41 98483-3963",
  email: "quadrat@quadratengenharia.com",
  endereco: {
    logradouro: "R. Mal. Deodoro da Fonseca, 1485",
    bairro: "Centro",
    cidade: "São José dos Pinhais",
    estado: "PR",
    completo:
      "R. Mal. Deodoro da Fonseca, 1485, Centro, São José dos Pinhais, PR, CEP 83005-350",
    urlGoogleMaps:
      "https://www.google.com/maps/search/?api=1&query=R.+Mal.+Deodoro+da+Fonseca,+1485,+Centro,+S%C3%A3o+Jos%C3%A9+dos+Pinhais,+PR,+83005-350",
  },
  horarioAtendimento: "Segunda a sexta, das 08h às 18h",
} as const;

/** Sem endereço, o ícone aparece no rodapé, mas não é um link. */
export const REDES_SOCIAIS = {
  instagram: "",
  facebook: "",
};

export function montarLinkWhatsApp(
  assunto?: string,
  mensagemPersonalizada?: string
): string {
  const mensagem = mensagemPersonalizada
    ? mensagemPersonalizada
    : assunto
      ? `Olá, equipe da Quadrat. Gostaria de solicitar um orçamento para ${assunto}.`
      : "Olá, equipe da Quadrat. Gostaria de solicitar um orçamento.";

  return `https://api.whatsapp.com/send/?phone=${DADOS_SITE.numeroWhatsApp}&text=${encodeURIComponent(mensagem)}`;
}

export interface ChamadaFinal {
  titulo: string;
  descricao: string;
}

export const CHAMADA_FINAL: ChamadaFinal = {
  titulo: "Conte o que o seu imóvel ou projeto precisa",
  descricao:
    "Analisamos a documentação, indicamos o melhor caminho e enviamos uma proposta com etapas e prazos.",
};

export const CHAMADA_ORCAMENTO = {
  titulo: "Vamos regularizar e tirar o seu projeto do papel?",
  descricao:
    "Conte qual é a situação do seu imóvel ou empreendimento. Analisamos a documentação, indicamos o melhor caminho e enviamos uma proposta com etapas e prazos.",
  rotuloBotao: "Pedir orçamento",
} as const;

export interface ItemNavegacao {
  rotulo: string;
  caminho: string;
}

export const ITENS_NAVEGACAO_PRINCIPAL: ItemNavegacao[] = [
  { rotulo: "Início", caminho: "/" },
  { rotulo: "Serviços", caminho: "/servicos" },
  { rotulo: "Sobre", caminho: "/sobre" },
  { rotulo: "Contato", caminho: "/contato" },
];

/** Aparece quando alguém compartilha um link. O openGraph de cada página substitui o do layout, então todas precisam citar. */
export const IMAGEM_COMPARTILHAMENTO = {
  url: "/images/compartilhamento.png",
  width: 1200,
  height: 630,
  alt: DADOS_SITE.textoAlternativoLogo,
};

export const SEO_PAGINAS = {
  inicio: {
    titulo:
      "Quadrat Engenharia e Topografia | Topografia, Projetos e Regularização de Imóveis",
    descricao:
      "Topografia, projetos de engenharia, aprovações, obras e regularização de imóveis, incluindo REURB. Sede em São José dos Pinhais, PR, com atendimento em todo o Brasil.",
    canonica: "/",
  },
  servicos: {
    titulo: "Serviços | Quadrat Engenharia e Topografia",
    descricao:
      "Conheça os serviços da Quadrat: topografia, mapeamento 3D, projetos, aprovações, fiscalização de obras, construção, incorporação, regularização de imóveis e REURB.",
    canonica: "/servicos",
  },
  sobre: {
    titulo: "Quem somos | Quadrat Engenharia e Topografia",
    descricao:
      "Empresa de engenharia civil e cartográfica com sede em São José dos Pinhais, PR: mais de 1.500 projetos em 7 estados e mais de 2 mil lotes regularizados.",
    canonica: "/sobre",
  },
  contato: {
    titulo: "Contato e Orçamento | Quadrat Engenharia e Topografia",
    descricao:
      "Solicite orçamento de topografia, projetos, aprovações, obras e regularização de imóveis. Atendimento da Quadrat em São José dos Pinhais, PR, para todo o Brasil.",
    canonica: "/contato",
  },
  privacidade: {
    titulo: "Política de Privacidade | Quadrat Engenharia e Topografia",
    descricao:
      "Política de Privacidade da Quadrat Engenharia e Topografia em conformidade com a Lei Geral de Proteção de Dados (LGPD).",
    canonica: "/politica-de-privacidade",
  },
  termos: {
    titulo: "Termos de Uso | Quadrat Engenharia e Topografia",
    descricao:
      "Termos e condições gerais de uso do site institucional da Quadrat Engenharia e Topografia.",
    canonica: "/termos",
  },
} as const;
