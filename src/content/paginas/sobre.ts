export const CONTEUDO_SOBRE = {
  titulo: "Quem somos",
  introducao:
    "Uma empresa de engenharia civil e engenharia cartográfica que cuida do seu projeto ou imóvel do terreno ao registro.",
  quemSomos: {
    titulo: "Tudo parte do conhecimento exato do terreno",
    paragrafos: [
      "A Quadrat Engenharia e Topografia tem sede em São José dos Pinhais, na Região Metropolitana de Curitiba (PR). Em mais de 4 anos, realizou mais de 1.500 projetos em 7 estados e ajudou a regularizar mais de 2 mil lotes por meio da REURB.",
      "A partir do levantamento topográfico, desenvolvemos os projetos, conduzimos as aprovações e licenças, acompanhamos a obra e, quando o imóvel tem pendências documentais, cuidamos da regularização até o registro em cartório.",
      "Reunir essas etapas em uma só equipe evita retrabalho. A medição que serve ao projeto é a mesma que sustenta o processo na prefeitura e o memorial descritivo no cartório. Isso reduz divergências, prazos e custos.",
    ],
  },
  areasAtuacao: {
    titulo: "Três frentes de atuação",
    observacao: "As frentes podem ser contratadas juntas ou separadamente.",
    itens: [
      {
        titulo: "Topografia",
        caminho: "/servicos/topografia",
        desenho: "frente-topografia",
        descricao:
          "Levantamentos, georreferenciamento, mapeamento aéreo, laser scanning e batimetria, do trabalho de campo à entrega dos dados.",
      },
      {
        titulo: "Engenharia e Construção",
        caminho: "/servicos/engenharia-e-construcao",
        desenho: "frente-engenharia",
        descricao:
          "Projetos, aprovações, licenças, regularizações e execução de obras.",
      },
      {
        titulo: "Incorporação",
        caminho: "/servicos/incorporacao",
        desenho: "frente-incorporacao",
        descricao:
          "Desenvolvimento de empreendimentos, unindo visão estratégica, planejamento e conhecimento de mercado.",
      },
    ],
  },
  processo: {
    titulo: "Como trabalhamos",
    desenho: "processo-sobre",
    etapas: [
      {
        titulo: "Diagnóstico",
        texto:
          "Analisamos documentos, matrícula, legislação municipal e a situação real do imóvel.",
      },
      {
        titulo: "Levantamento",
        texto:
          "Medimos o terreno em campo com a precisão que cada finalidade exige.",
      },
      {
        titulo: "Projeto",
        texto: "Elaboramos plantas, memoriais, estudos e projetos com ART.",
      },
      {
        titulo: "Aprovação",
        texto:
          "Conduzimos os processos nos órgãos competentes e respondemos às exigências.",
      },
      {
        titulo: "Execução e registro",
        texto:
          "Acompanhamos a obra ou o processo até a emissão do documento final.",
      },
    ],
  },
  principios: [
    {
      rotulo: "Missão",
      texto:
        "Transformar medições em informações confiáveis para decisões importantes, com precisão, eficiência e responsabilidade.",
    },
    {
      rotulo: "Visão",
      texto:
        "Ser referência nacional em tecnologia e precisão aplicadas à engenharia.",
    },
    {
      rotulo: "Valores",
      texto: "Precisão, tecnologia, compromisso, ética, segurança e excelência.",
    },
  ],
  presencaNacional: {
    titulo: "Equipe e presença no Brasil",
    descricao:
      "Com sede em São José dos Pinhais (PR), atendemos projetos em todo o Brasil.",
    imagemEquipe: undefined as string | undefined,
    textoAlternativoEquipe: "Equipe da Quadrat Engenharia e Topografia",
    legendaPlaceholderEquipe: "Foto: equipe da Quadrat Engenharia e Topografia",
  },
} as const;
