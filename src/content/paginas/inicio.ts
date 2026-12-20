import type { IdCaso } from "@/content/catalogo/servicos";

interface EtapaCaso {
  nome: string;
  fala: string;
}

interface HistoriaCaso {
  caminho: string;
  etapas: [EtapaCaso, EtapaCaso, EtapaCaso, EtapaCaso];
}

const HISTORIAS_CASOS: Record<IdCaso, HistoriaCaso> = {
  reurb: {
    caminho: "O caminho é a REURB, a regularização fundiária.",
    etapas: [
      {
        nome: "Como está",
        fala: "Há casas e ruas, mas nenhum lote tem matrícula.",
      },
      {
        nome: "Levantamento",
        fala: "Medimos cada casa, rua e divisa como ela é hoje.",
      },
      {
        nome: "Projeto",
        fala: "Os lotes e as ruas são desenhados a partir do que já existe.",
      },
      {
        nome: "Matrículas",
        fala: "Com o projeto aprovado e registrado, cada lote pode ter a própria matrícula.",
      },
    ],
  },
  usucapiao: {
    caminho: "O caminho é a usucapião.",
    etapas: [
      {
        nome: "Como está",
        fala: "Os vizinhos têm matrícula. Este terreno, ocupado há anos, não tem.",
      },
      {
        nome: "Levantamento",
        fala: "Medimos o terreno como ele é ocupado hoje.",
      },
      {
        nome: "Planta",
        fala: "A planta e o memorial recebem a assinatura dos vizinhos de divisa.",
      },
      {
        nome: "Matrícula",
        fala: "Reconhecida a usucapião, o imóvel passa a ter matrícula em seu nome.",
      },
    ],
  },
  "retificacao-de-area": {
    caminho: "O caminho é a retificação de área.",
    etapas: [
      {
        nome: "Como está",
        fala: "Neste exemplo, a matrícula descreve um terreno de 312,00 m².",
      },
      {
        nome: "Levantamento",
        fala: "Medimos as divisas que existem de verdade no terreno.",
      },
      {
        nome: "Comparação",
        fala: "O terreno real tem 392,45 m². O desenho da matrícula não coincide com ele.",
      },
      {
        nome: "Correção",
        fala: "Com a concordância dos vizinhos, a matrícula passa a descrever o terreno real.",
      },
    ],
  },
  "desmembramento-e-unificacao": {
    caminho: "O caminho é o desmembramento ou a unificação.",
    etapas: [
      {
        nome: "Como está",
        fala: "De um lado, um terreno para dividir. Do outro, dois lotes para juntar.",
      },
      {
        nome: "Levantamento",
        fala: "Medimos os terrenos e conferimos a frente de cada lote.",
      },
      {
        nome: "Projeto",
        fala: "No primeiro, nasce uma divisa. No segundo, a divisa deixa de existir.",
      },
      {
        nome: "Matrículas",
        fala: "Cada novo imóvel ganha a sua própria matrícula.",
      },
    ],
  },
  "regularizacao-da-construcao": {
    caminho: "O caminho é a regularização da construção.",
    etapas: [
      {
        nome: "Como está",
        fala: "A casa existe, mas a matrícula mostra só o terreno.",
      },
      {
        nome: "Levantamento",
        fala: "Medimos a construção como ela está hoje.",
      },
      {
        nome: "Aprovação",
        fala: "O projeto é aprovado na prefeitura, que emite o habite-se.",
      },
      {
        nome: "Averbação",
        fala: "A construção passa a constar na matrícula, com 102,16 m² neste exemplo.",
      },
    ],
  },
  "imoveis-rurais": {
    caminho: "O caminho é a regularização rural.",
    etapas: [
      {
        nome: "Como está",
        fala: "A divisa é incerta e cada cadastro informa uma área diferente.",
      },
      {
        nome: "Levantamento",
        fala: "Medimos a propriedade marco por marco, até fechar a divisa.",
      },
      {
        nome: "Certificação",
        fala: "A planta e o memorial passam pela certificação no INCRA.",
      },
      {
        nome: "Cadastros",
        fala: "Matrícula, CCIR e ITR passam a informar a mesma área.",
      },
    ],
  },
};

export const CONTEUDO_INICIO = {
  hero: {
    sobretitulo: "Quadrat Engenharia e Topografia",
    titulo:
      "Do terreno ao registro: engenharia que tira o seu projeto do papel e regulariza o seu imóvel",
    subtitulo:
      "Medimos, projetamos, aprovamos, construímos e regularizamos, a partir de São José dos Pinhais (PR), com atendimento em todo o Brasil.",
    rotuloCtaPrincipal: "Pedir orçamento",
    rotuloCtaSecundario: "Conheça nossos serviços",
    pilares: ["Topografia", "Engenharia e Construção", "Incorporação"],
    video: "/videos/hero-quadrat-teste.mp4",
    imagem: "/images/hero-topografo.png",
    textoAlternativoImagem:
      "Profissional da Quadrat Engenharia e Topografia medindo uma obra em campo",
  },
  apresentacao: {
    sobretitulo: "A Quadrat",
    titulo: "Nosso trabalho começa no conhecimento exato do terreno",
    paragrafos: [
      "A partir do levantamento topográfico, desenvolvemos os projetos, conduzimos as aprovações e licenças, acompanhamos a obra e, quando o imóvel tem pendências, cuidamos da regularização até o registro em cartório.",
      "Reunir essas etapas em uma só equipe evita retrabalho: a medição que serve ao projeto é a mesma que sustenta o processo na prefeitura e o memorial no cartório.",
    ],
    imagem: undefined as string | undefined,
    textoAlternativoImagem: "Equipe da Quadrat em um levantamento de campo",
    legendaPlaceholder: "Inserir foto: equipe da Quadrat em campo",
    rotuloBotao: "Conheça a Quadrat",
  },
  numeros: {
    titulo: "Números da Quadrat",
    destaques: [
      { valor: "+1.500", rotulo: "projetos realizados" },
      { valor: "+2 mil", rotulo: "lotes regularizados via REURB" },
    ],
    demais: [
      { valor: "+4", rotulo: "anos de mercado" },
      { valor: "7", rotulo: "estados atendidos" },
      {
        valor: "100%",
        rotulo: "dos projetos entregues até hoje com precisão centimétrica",
      },
    ],
    observacao:
      "A precisão de cada novo trabalho é definida na proposta, conforme a finalidade e a norma técnica aplicável.",
  },
  secaoSolucoes: {
    sobretitulo: "O que fazemos",
    titulo: "Do levantamento ao cartório, com uma só equipe",
    introducao:
      "Selecione um serviço para ver o que está incluído. Eles podem ser contratados juntos ou separadamente.",
    rotuloVerTodos: "Ver todos os serviços",
  },
  casos: {
    titulo: "Qual é o seu caso?",
    introducao:
      "Escolha a situação do imóvel e veja o caminho até a regularização.",
    historias: HISTORIAS_CASOS,
    rotuloRepetir: "Ver de novo",
    observacao: "Desenhos e medidas de exemplo.",
  },
  segmentos: {
    sobretitulo: "Onde atuamos",
    titulo: "Quem conta com a nossa engenharia",
    introducao:
      "Atendemos proprietários, incorporadoras, loteadoras, construtoras, indústrias, produtores rurais e o poder público.",
    itens: [
      {
        titulo: "Construção civil e canteiros",
        descricao:
          "Locação da obra, controle de cotas e volumes, medições e levantamento final do que foi executado.",
      },
      {
        titulo: "Loteamentos e incorporação",
        descricao:
          "Projeto urbanístico, drenagem, terraplenagem, licenças e aprovação na prefeitura.",
      },
      {
        titulo: "Indústrias e retrofit",
        descricao:
          "Laser scanning 3D de instalações existentes para reforma, ampliação e modelagem BIM.",
      },
      {
        titulo: "Imóveis rurais e agronegócio",
        descricao:
          "Georreferenciamento, certificação no INCRA e atualização dos cadastros da propriedade.",
      },
      {
        titulo: "Recursos hídricos e barragens",
        descricao:
          "Batimetria para calcular volume, acompanhar assoreamento e planejar dragagens.",
      },
      {
        titulo: "Regularização fundiária (REURB)",
        descricao:
          "Do diagnóstico do núcleo à matrícula individual de cada lote.",
      },
      {
        titulo: "Prefeituras e órgãos públicos",
        descricao:
          "Regularização de bairros e apoio técnico à fiscalização de obras públicas.",
      },
    ],
  },
  porQue: {
    sobretitulo: "Por que a Quadrat",
    titulo: "A mesma equipe, da primeira medição ao documento final",
    desenho: "por-que",
    itens: [
      {
        titulo: "Começamos pela medição",
        texto:
          "Projeto e regularização partem de um levantamento preciso do terreno, feito pela nossa própria equipe.",
      },
      {
        titulo: "Cuidamos da burocracia",
        texto:
          "Montamos os processos, protocolamos e acompanhamos cada exigência na prefeitura, nos órgãos ambientais, no INCRA e no cartório.",
      },
      {
        titulo: "Responsabilidade técnica",
        texto:
          "Todo trabalho é assinado por profissional habilitado, com Anotação de Responsabilidade Técnica (ART).",
      },
      {
        titulo: "Clareza em cada etapa",
        texto:
          "Você sabe o que está sendo feito, o que falta e quanto tempo cada fase costuma levar.",
      },
    ],
  },
  cenaTerreno: {
    titulo: "Do terreno à obra",
    rotuloRepetir: "Ver de novo",
    etapas: [
      {
        rotulo: "Terreno",
        titulo: "Todo projeto começa no terreno.",
        texto:
          "Antes de desenhar, aprovar ou construir, é preciso saber o que existe ali.",
      },
      {
        rotulo: "Captura",
        titulo: "Medimos cada detalhe.",
        texto:
          "Drone, laser scanner e GNSS registram solo, rua, construções e vegetação em uma nuvem de pontos.",
      },
      {
        rotulo: "Modelo",
        titulo: "Separamos o que importa.",
        texto:
          "A vegetação sai, o solo fica. Os pontos viram um modelo do terreno.",
      },
      {
        rotulo: "Planta",
        titulo: "O terreno vira planta.",
        texto:
          "Limites, ruas e edificações desenhados para o projeto, a prefeitura e o cartório.",
      },
      {
        rotulo: "Obra",
        titulo: "Precisão que transforma dados em decisões.",
        texto: "E a obra começa no lugar certo.",
      },
    ],
  },
} as const;
