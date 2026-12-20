import type { ChamadaFinal } from "@/content/site";
import type { IdCenaCabecalho, IdDesenho } from "@/lib/cabecalhos/cena";

export type GrupoServico = "medir" | "aprovar" | "construir" | "regularizar";

export interface PerguntaServico {
  id: string;
  pergunta: string;
  resposta: string;
}

export interface ItemSecaoServico {
  titulo: string;
  texto?: string;
  desenho?: IdDesenho;
}

export interface SecaoServico {
  id: string;
  titulo: string;
  texto: string;
  itens?: ItemSecaoServico[];
  desenho?: IdDesenho;
}

export interface EtapaProcesso {
  titulo: string;
  texto: string;
}

export type IdCaso =
  | "reurb"
  | "usucapiao"
  | "retificacao-de-area"
  | "desmembramento-e-unificacao"
  | "regularizacao-da-construcao"
  | "imoveis-rurais";

export interface CasoRegularizacao {
  id: IdCaso;
  situacao: string;
  caminho: string;
  destino: string;
}

export interface RegistroServico {
  slug: string;
  titulo: string;
  grupo: GrupoServico;
  descricaoCurta: string;
  apresentacao: string;
  /** Maquete animada do cabeçalho e da lista da página inicial. */
  cena: IdCenaCabecalho;
  casos?: CasoRegularizacao[];
  secoes: SecaoServico[];
  processo?: {
    titulo: string;
    etapas: EtapaProcesso[];
    /** Maquete que avança junto com as etapas. */
    desenho?: IdDesenho;
  };
  entregas: string[];
  /** Alvará, certidão e matrícula não dependem só da Quadrat: a página avisa. */
  dependeDeOrgaoPublico?: boolean;
  paraOrcamento: string[];
  perguntas: PerguntaServico[];
  chamadaFinal: ChamadaFinal;
  tituloSeo: string;
  descricaoSeo: string;
}

export const GRUPOS_SERVICOS: { id: GrupoServico; titulo: string }[] = [
  { id: "medir", titulo: "Medir o terreno" },
  { id: "aprovar", titulo: "Projetar e aprovar" },
  { id: "construir", titulo: "Construir e incorporar" },
  { id: "regularizar", titulo: "Regularizar o imóvel" },
];

export const LISTA_SERVICOS: RegistroServico[] = [
  {
    slug: "topografia",
    titulo: "Topografia e georreferenciamento",
    grupo: "medir",
    descricaoCurta:
      "Medição do terreno, georreferenciamento de imóveis e locação de obras",
    apresentacao:
      "Medimos o terreno com a precisão que cada finalidade exige e entregamos plantas, memoriais e arquivos digitais prontos para projeto, aprovação e cartório.",
    cena: "topografia",
    secoes: [
      {
        id: "levantamento-topografico",
        titulo: "Levantamento topográfico",
        texto:
          "É a base de qualquer projeto, aprovação ou regularização. Escolhemos o tipo de levantamento conforme o uso que você vai dar a ele.",
        itens: [
          {
            titulo: "Planialtimétrico",
            texto: "Medidas, área, relevo e cotas do terreno.",
            desenho: "planialtimetrico",
          },
          {
            titulo: "Cadastral",
            texto:
              "Tudo o que existe no imóvel e no entorno: construções, muros, árvores, redes e calçadas.",
            desenho: "cadastral",
          },
          {
            titulo: "Planta e memorial descritivo",
            texto:
              "Descrição técnica do perímetro, exigida em retificações, usucapião, desmembramentos e escrituras.",
            desenho: "planta-e-memorial",
          },
          {
            titulo: "Cálculo de volumes",
            texto: "Corte, aterro e estoques de material.",
            desenho: "volumes-de-terra",
          },
        ],
      },
      {
        id: "georreferenciamento",
        titulo: "Georreferenciamento de imóveis rurais",
        texto:
          "Definimos com exatidão os limites da propriedade, conforme as normas do INCRA, e conduzimos a certificação no SIGEF e a averbação no cartório. Isso evita sobreposição com vizinhos e dá segurança para vender, dividir, herdar ou oferecer a terra em garantia.",
        desenho: "georreferenciamento",
      },
      {
        id: "locacao-de-obras",
        titulo: "Locação e controle de obras",
        texto:
          "Marcamos o projeto no terreno antes da escavação e conferimos as medidas durante a execução, para que a obra comece e continue no lugar certo.",
        desenho: "locacao",
      },
    ],
    entregas: [
      "Planta do terreno",
      "Memorial descritivo, quando o processo exige",
      "Arquivos digitais, como PDF e DWG",
      "Anotação de Responsabilidade Técnica (ART)",
      "Certificação no INCRA, em imóveis rurais",
    ],
    dependeDeOrgaoPublico: true,
    paraOrcamento: [
      "Endereço ou localização no mapa",
      "Área aproximada do terreno",
      "Finalidade: projeto, obra, venda ou regularização",
      "Matrícula do imóvel, se tiver",
    ],
    perguntas: [
      {
        id: "topografia-tipos",
        pergunta:
          "Qual a diferença entre levantamento planimétrico e planialtimétrico?",
        resposta:
          "O planimétrico registra o perímetro, a área e o que existe no terreno. O planialtimétrico inclui também as alturas, por isso é o indicado para projetos de arquitetura, drenagem e terraplenagem.",
      },
      {
        id: "topografia-prazo-incra",
        pergunta: "O georreferenciamento rural já é obrigatório?",
        resposta:
          "O Decreto nº 12.689/2025 adiou para 21 de outubro de 2029 a obrigatoriedade da certificação no INCRA. Mesmo assim, cartórios, bancos e compradores continuam pedindo a descrição georreferenciada, e regularizar antes evita atrasos em negócios futuros.",
      },
      {
        id: "topografia-precisao-incra",
        pergunta: "Qual precisão o INCRA exige?",
        resposta:
          "A norma técnica do INCRA (3ª edição) define a precisão mínima conforme o tipo de limite: 0,50 m para limites artificiais, como cercas e muros; 3,00 m para limites naturais, como rios e córregos; e 7,50 m para pontos onde não é possível chegar.",
      },
      {
        id: "topografia-certificacao",
        pergunta: "Como funciona a certificação no INCRA?",
        resposta:
          "O memorial precisa ser assinado por profissional habilitado e credenciado no INCRA, com ART. Antes de certificar, o SIGEF confere automaticamente se há sobreposição com imóveis vizinhos.",
      },
      {
        id: "topografia-norma",
        pergunta: "Qual norma os levantamentos seguem?",
        resposta:
          "Seguimos a ABNT NBR 13133:2021, norma brasileira para a execução de levantamentos topográficos.",
      },
    ],
    chamadaFinal: {
      titulo: "Precisa medir um terreno?",
      descricao:
        "Informe onde ele fica, a área aproximada e a finalidade do levantamento. Enviamos uma proposta com etapas e prazos.",
    },
    tituloSeo:
      "Topografia e Georreferenciamento | Quadrat Engenharia e Topografia",
    descricaoSeo:
      "Levantamento topográfico, georreferenciamento de imóveis rurais conforme o INCRA e locação de obras, com planta, memorial descritivo e ART.",
  },
  {
    slug: "mapeamento-3d",
    titulo: "Mapeamento 3D",
    grupo: "medir",
    descricaoCurta:
      "Drone, laser scanning e batimetria para áreas, construções e corpos d'água",
    apresentacao:
      "Registramos em três dimensões grandes áreas, construções e o fundo de rios e reservatórios, e transformamos esses dados em plantas, modelos e volumes.",
    cena: "mapeamento",
    secoes: [
      {
        id: "aerofotogrametria",
        titulo: "Aerofotogrametria com drone",
        texto:
          "Mapeamos grandes áreas em poucas horas de voo. É especialmente útil em loteamentos, REURB, áreas rurais e obras de terraplenagem.",
        desenho: "voo-de-drone",
        itens: [
          {
            titulo: "Ortofoto",
            texto: "Imagem aérea corrigida e em escala.",
          },
          { titulo: "Modelo digital do terreno e da superfície" },
          { titulo: "Plantas com as alturas do terreno" },
          { titulo: "Volumes de terraplenagem e de pilhas de material" },
          { titulo: "Acompanhamento visual da evolução da obra" },
        ],
      },
      {
        id: "laser-scanning",
        titulo: "Laser scanning 3D",
        texto:
          "Capturamos milhões de pontos de edificações, indústrias e estruturas em poucas horas. O resultado é uma nuvem de pontos fiel ao que existe.",
        desenho: "laser-scanning",
        itens: [
          { titulo: "Registro de como a obra ficou (as built)" },
          { titulo: "Modelagem BIM de edificações existentes" },
          { titulo: "Projetos de retrofit, reforma e ampliação" },
          { titulo: "Engenharia reversa de instalações e estruturas" },
          { titulo: "Plantas e fachadas de imóveis a regularizar" },
        ],
      },
      {
        id: "batimetria",
        titulo: "Batimetria",
        texto:
          "Medimos o fundo de rios, lagos, reservatórios, barragens e portos para obter profundidades, volumes e o relevo submerso.",
        desenho: "batimetria",
        itens: [
          {
            titulo:
              "Projeto e manutenção de barragens, pontes, captações e obras portuárias",
          },
          { titulo: "Volume e assoreamento de reservatórios" },
          { titulo: "Planejamento e controle de dragagens" },
          { titulo: "Estudos ambientais e de recursos hídricos" },
        ],
      },
    ],
    entregas: [
      "Imagem aérea corrigida e em escala (ortofoto)",
      "Modelo digital do terreno e da superfície",
      "Nuvem de pontos em formatos como RCP, RCS, E57 e LAS",
      "Plantas e cálculo de volumes",
    ],
    paraOrcamento: [
      "Localização da área ou da construção",
      "Tamanho aproximado",
      "O que você precisa receber: planta, modelo ou volume",
      "Horários e regras de acesso ao local",
    ],
    perguntas: [
      {
        id: "mapeamento-precisao-drone",
        pergunta: "O mapeamento com drone tem precisão para engenharia?",
        resposta:
          "Sim. Os voos são apoiados por pontos de controle medidos em campo, e a precisão dos produtos é verificada pelo Padrão de Exatidão Cartográfica (PEC-PCD).",
      },
      {
        id: "mapeamento-norma-laser",
        pergunta: "O laser scanning é aceito pela norma de topografia?",
        resposta:
          "A NBR 13133:2021 admite o laser scanner no levantamento de detalhes, desde que as cenas sejam amarradas a pontos medidos em campo, como fazemos.",
      },
      {
        id: "mapeamento-paralisacao",
        pergunta: "É preciso parar a fábrica ou a obra durante o escaneamento?",
        resposta:
          "Na maioria dos casos, não. Cada varredura leva poucos minutos, e o trabalho é planejado para interferir o mínimo possível na rotina do local.",
      },
      {
        id: "mapeamento-programas",
        pergunta: "Em quais programas posso abrir a nuvem de pontos?",
        resposta:
          "Entregamos em formatos usados pelo mercado, como RCP, RCS, E57 e LAS, compatíveis com Revit, AutoCAD, Civil 3D, Archicad e Navisworks.",
      },
    ],
    chamadaFinal: {
      titulo: "O que você precisa mapear?",
      descricao:
        "Conte onde fica a área ou a construção e o que você precisa receber. Enviamos uma proposta com etapas e prazos.",
    },
    tituloSeo:
      "Mapeamento 3D: Drone, Laser Scanning e Batimetria | Quadrat Engenharia e Topografia",
    descricaoSeo:
      "Aerofotogrametria com drone, laser scanning 3D e batimetria de rios, lagos, barragens e portos, com plantas, modelos e cálculo de volumes.",
  },
  {
    slug: "projetos-de-engenharia",
    titulo: "Projetos de engenharia",
    grupo: "aprovar",
    descricaoCurta:
      "Drenagem, terraplenagem, pavimentação, urbanismo e arquitetura",
    apresentacao:
      "Desenvolvemos projetos de infraestrutura e de edificação prontos para aprovar e executar. Todos partem da medição do terreno.",
    cena: "projetos",
    secoes: [
      {
        id: "drenagem",
        titulo: "Projeto de drenagem",
        texto:
          "Dimensionamos o caminho da água da chuva para proteger lotes, vias e construções contra alagamento e erosão. O projeto define bocas de lobo, galerias, sarjetas, caixas de passagem e pontos de lançamento, com base na bacia e nas chuvas da região.",
        desenho: "drenagem",
      },
      {
        id: "terraplenagem",
        titulo: "Projeto de terraplenagem",
        texto:
          "Definimos como o terreno será cortado, aterrado e nivelado. O projeto equilibra os volumes de corte e aterro, o que reduz o transporte de terra e o custo da obra, e serve de base para a licença exigida por muitos municípios.",
        desenho: "terraplenagem",
      },
      {
        id: "pavimentacao",
        titulo: "Projeto de pavimentação",
        texto:
          "Projetamos ruas, acessos, pátios e estacionamentos conforme o tráfego previsto e o solo do local. O projeto conversa com a drenagem e a terraplenagem para o pavimento durar e a água escoar.",
        desenho: "pavimentacao",
      },
      {
        id: "urbanistico",
        titulo: "Projeto urbanístico",
        texto:
          "Desenhamos loteamentos, desmembramentos e condomínios: quadras, lotes, ruas, áreas verdes e áreas institucionais. É a peça central para aprovar o empreendimento e registrá-lo em cartório.",
        desenho: "urbanistico",
      },
      {
        id: "arquitetonico",
        titulo: "Projeto arquitetônico",
        texto:
          "Projetamos residências, edificações comerciais e ampliações, do estudo preliminar ao projeto legal para a prefeitura. Também desenhamos construções que já existem, quando é preciso regularizá-las.",
        desenho: "arquitetonico",
      },
    ],
    entregas: [
      "Projeto pronto para aprovar e executar",
      "Memorial descritivo e memorial de cálculo",
      "Quantitativos de materiais e serviços",
      "Anotação de Responsabilidade Técnica (ART)",
    ],
    paraOrcamento: [
      "Localização do terreno",
      "O que você pretende construir",
      "Levantamento do terreno, se já existir; se não, nossa equipe faz",
    ],
    perguntas: [
      {
        id: "projetos-levantamento",
        pergunta: "Preciso medir o terreno antes de projetar?",
        resposta:
          "Sim. Todos os projetos partem de um levantamento planialtimétrico do terreno, que pode ser feito pela nossa própria equipe.",
      },
      {
        id: "projetos-loteamento",
        pergunta: "Que regras um loteamento precisa seguir?",
        resposta:
          "As diretrizes da prefeitura, o plano diretor do município e a Lei de Parcelamento do Solo Urbano (Lei nº 6.766/1979).",
      },
    ],
    chamadaFinal: {
      titulo: "Já tem o terreno e falta o projeto?",
      descricao:
        "Conte onde ele fica e o que você pretende construir. Enviamos uma proposta com etapas e prazos.",
    },
    tituloSeo: "Projetos de Engenharia | Quadrat Engenharia e Topografia",
    descricaoSeo:
      "Projetos de drenagem, terraplenagem, pavimentação, urbanismo e arquitetura, com memoriais, quantitativos e ART.",
  },
  {
    slug: "aprovacoes-e-licenciamento",
    titulo: "Aprovações e licenciamento",
    grupo: "aprovar",
    descricaoCurta:
      "Alvarás, habite-se, licença ambiental, terraplenagem e EIV",
    apresentacao:
      "Cuidamos da tramitação que separa o projeto da obra liberada: reunimos os documentos, protocolamos, acompanhamos e respondemos às exigências até sair cada licença.",
    cena: "aprovacoes",
    secoes: [
      {
        id: "aprovacao-de-projetos",
        titulo: "Aprovação de projetos",
        texto:
          "Aprovamos projetos de edificação, loteamento, desmembramento e infraestrutura na prefeitura e nas concessionárias de água, esgoto e energia. Antes de protocolar, conferimos o plano diretor, o zoneamento e o código de obras, o que diminui as idas e vindas.",
        desenho: "aprovacao-de-projetos",
      },
      {
        id: "alvaras",
        titulo: "Alvarás e habite-se",
        texto:
          "Conduzimos o pedido de cada alvará necessário ao empreendimento, do início ao fim da obra.",
        desenho: "alvaras",
        itens: [
          {
            titulo: "Alvará de construção",
            texto: "Para obras novas, reformas e ampliações.",
          },
          { titulo: "Alvará de loteamento ou de parcelamento do solo" },
          { titulo: "Alvará de demolição" },
          {
            titulo: "Habite-se",
            texto: "Certificado emitido ao final da construção.",
          },
        ],
      },
      {
        id: "licenca-de-terraplenagem",
        titulo: "Licença de terraplenagem",
        texto:
          "Muitos municípios exigem autorização para movimentar terra, mesmo sem obra vinculada. Preparamos o projeto, o levantamento do terreno, a definição do destino do material excedente e a ART, e acompanhamos o processo até a liberação.",
        desenho: "licenca-de-terraplenagem",
      },
      {
        id: "licenca-ambiental",
        titulo: "Licença ambiental",
        texto:
          "Identificamos a modalidade de licença do seu empreendimento, elaboramos ou coordenamos os estudos exigidos e acompanhamos o processo no órgão competente.",
        desenho: "licenca-ambiental",
      },
      {
        id: "estudo-de-impacto-de-vizinhanca",
        titulo: "Estudo de Impacto de Vizinhança (EIV)",
        texto:
          "É exigido por lei municipal para empreendimentos que podem alterar a vida no entorno, como condomínios, loteamentos, galpões e comércios de grande porte. Elaboramos o estudo e o relatório e propomos medidas para reduzir ou compensar os impactos.",
        desenho: "impacto-de-vizinhanca",
      },
    ],
    entregas: [
      "O documento do órgão: alvará, licença ou habite-se",
      "Plano de resíduos da obra (PGRCC), quando exigido",
      "Estudo de Impacto de Vizinhança (EIV), quando exigido",
      "Acompanhamento do processo e resposta às exigências",
    ],
    dependeDeOrgaoPublico: true,
    paraOrcamento: [
      "Endereço do imóvel",
      "Projeto, se já existir",
      "Matrícula do imóvel, se tiver",
      "Exigências que o órgão já fez, se o processo começou",
    ],
    perguntas: [
      {
        id: "aprovacoes-sjp",
        pergunta: "Como funciona a aprovação em São José dos Pinhais?",
        resposta:
          "O pedido é digital, pela plataforma Aprova, da Secretaria Municipal de Urbanismo. Passa por triagem, conferência de documentos, análise técnica e, quando necessário, consulta a outros órgãos. Cuidamos do protocolo, das exigências e das taxas até a emissão do alvará.",
      },
      {
        id: "aprovacoes-cvco",
        pergunta: "O que é o CVCO?",
        resposta:
          "É o nome do habite-se em São José dos Pinhais: Certificado de Vistoria de Conclusão de Obras. Também é pedido pela plataforma Aprova.",
      },
      {
        id: "aprovacoes-residuos",
        pergunta: "Preciso apresentar um plano de resíduos da obra?",
        resposta:
          "Em São José dos Pinhais, sim. O alvará de construção e a licença de demolição dependem da aprovação do Plano de Gerenciamento de Resíduos da Construção Civil (PGRCC) na Secretaria de Meio Ambiente. Também preparamos esse plano.",
      },
      {
        id: "aprovacoes-terra-sjp",
        pergunta:
          "Como é a autorização de terraplenagem em São José dos Pinhais?",
        resposta:
          "A Secretaria Municipal de Meio Ambiente emite a autorização ambiental ou, conforme o caso, a dispensa de licença, com base na Portaria SEMMA nº 30/2022. O documento informa áreas e volumes de corte e aterro e limita a movimentação à área do projeto.",
      },
      {
        id: "aprovacoes-ambiental-parana",
        pergunta: "De que licença ambiental um loteamento precisa no Paraná?",
        resposta:
          "Depende do porte e do local. Pode ser a declaração de inexigibilidade (DILA), a licença por adesão e compromisso (LAC), a licença simplificada (LAS), a autorização para desmembramento ou o licenciamento de regularização. As regras estão na Resolução SEDEST nº 50/2022 e na Instrução Normativa IAT nº 21/2025, dentro da Lei nº 15.190/2025.",
      },
      {
        id: "aprovacoes-eiv",
        pergunta: "O que o Estudo de Impacto de Vizinhança avalia?",
        resposta:
          "O Estatuto da Cidade (Lei nº 10.257/2001) define o mínimo: adensamento populacional, equipamentos urbanos, uso do solo, valorização imobiliária, tráfego e transporte público, ventilação e iluminação, paisagem e patrimônio. Em São José dos Pinhais, o estudo segue a Instrução Normativa nº 02/2023 e é avaliado pelo CMPDU, o conselho municipal de planejamento.",
      },
    ],
    chamadaFinal: {
      titulo: "Precisa aprovar um projeto ou tirar um alvará?",
      descricao:
        "Conte em que cidade fica o imóvel e em que ponto está o processo. Enviamos uma proposta com etapas e prazos.",
    },
    tituloSeo:
      "Aprovações, Alvarás e Licenciamento | Quadrat Engenharia e Topografia",
    descricaoSeo:
      "Aprovação de projetos, alvará de construção, habite-se, licença ambiental, terraplenagem e Estudo de Impacto de Vizinhança (EIV).",
  },
  {
    slug: "acompanhamento-e-fiscalizacao",
    titulo: "Acompanhamento e fiscalização de obras",
    grupo: "construir",
    descricaoCurta: "Controle técnico para a obra seguir o projeto aprovado",
    apresentacao:
      "Acompanhamos a execução para que a obra saia como foi projetada e aprovada, no prazo e no custo previstos.",
    cena: "acompanhamento",
    secoes: [
      {
        id: "acompanhamento",
        titulo: "Acompanhamento de obra",
        texto:
          "Atuamos ao lado do proprietário ou do empreendedor durante a construção.",
        desenho: "medicao-de-servicos",
        itens: [
          { titulo: "Locação da obra, dos lotes, das vias e das redes" },
          { titulo: "Controle de cotas, alinhamentos e volumes de terra" },
          { titulo: "Conferência de drenagem, pavimentação e demais serviços" },
          { titulo: "Medições para o pagamento de empreiteiros" },
          {
            titulo: "Levantamento final da obra (as built)",
            texto: "Usado no recebimento, no habite-se e na averbação.",
          },
        ],
      },
      {
        id: "fiscalizacao",
        titulo: "Fiscalização de obras",
        texto:
          "Fiscalizamos obras de terceiros em nome do contratante: registramos ocorrências, conferimos qualidade e quantidades e apontamos o que precisa ser corrigido.",
        desenho: "fiscalizacao",
      },
    ],
    entregas: [
      "Relatórios e registros da obra",
      "Medições para o pagamento de empreiteiros",
      "Conferência do que foi executado com o projeto",
      "Levantamento final da obra (as built)",
    ],
    paraOrcamento: [
      "Cidade e etapa em que a obra está",
      "Projeto aprovado",
      "Cronograma ou contrato da obra, se houver",
    ],
    perguntas: [
      {
        id: "acompanhamento-frequencia",
        pergunta:
          "Vocês fazem só a locação inicial ou acompanham a obra inteira?",
        resposta:
          "Fazemos as duas coisas. Atendemos demandas pontuais, como a marcação das fundações, e contratos de acompanhamento ao longo da obra.",
      },
      {
        id: "acompanhamento-orgaos-publicos",
        pergunta: "A Quadrat apoia órgãos públicos na fiscalização?",
        resposta:
          "Sim. Prestamos apoio técnico ao fiscal do contrato, como prevê a Lei de Licitações (Lei nº 14.133/2021), com relatórios, medições e registros que ajudam nas decisões.",
      },
    ],
    chamadaFinal: {
      titulo: "Quer a sua obra conferida em cada etapa?",
      descricao:
        "Conte em que cidade ela fica e em que etapa está. Enviamos uma proposta com etapas e prazos.",
    },
    tituloSeo:
      "Acompanhamento e Fiscalização de Obras | Quadrat Engenharia e Topografia",
    descricaoSeo:
      "Locação, controle de cotas e volumes, medições de empreiteiros, as built e fiscalização de obras privadas e públicas.",
  },
  {
    slug: "engenharia-e-construcao",
    titulo: "Engenharia e Construção",
    grupo: "construir",
    descricaoCurta: "Execução de obras com responsabilidade técnica",
    apresentacao:
      "Executamos obras com a mesma base que usamos nos projetos: o terreno medido com precisão, o projeto aprovado e a equipe de topografia no canteiro.",
    cena: "construcao",
    secoes: [
      {
        id: "infraestrutura",
        titulo: "Obras de infraestrutura",
        texto:
          "Terraplenagem, drenagem, pavimentação e redes para loteamentos, condomínios e áreas industriais.",
        desenho: "infraestrutura",
      },
      {
        id: "edificacoes",
        titulo: "Edificações",
        texto:
          "Construção, reforma e ampliação de edificações residenciais, comerciais e industriais.",
        desenho: "edificacoes",
      },
      {
        id: "gestao-da-obra",
        titulo: "Gestão da obra",
        texto:
          "Planejamento, orçamento, cronograma, compras e controle de qualidade, com ART de execução.",
        desenho: "gestao-da-obra",
      },
      {
        id: "do-alvara-a-averbacao",
        titulo: "Do alvará à averbação",
        texto:
          "Cuidamos dos alvarás antes da obra e, ao final, do habite-se e da averbação da construção na matrícula.",
        desenho: "do-alvara-a-averbacao",
      },
    ],
    entregas: [
      "Obra executada conforme o projeto aprovado",
      "ART de execução",
      "Habite-se",
      "Averbação da construção na matrícula",
    ],
    dependeDeOrgaoPublico: true,
    paraOrcamento: [
      "Tipo de obra: nova, reforma ou ampliação",
      "Cidade",
      "Etapa em que estão os projetos",
    ],
    perguntas: [
      {
        id: "engenharia-contratacao",
        pergunta: "Posso contratar só a obra, sem os outros serviços?",
        resposta:
          "Sim. A frente de Engenharia e Construção pode ser contratada sozinha ou junto com topografia, projetos e aprovações.",
      },
      {
        id: "engenharia-orcamento",
        pergunta: "Como pedir uma avaliação da minha obra ou reforma?",
        resposta:
          "Fale conosco pelo WhatsApp e informe o tipo de obra, a cidade e em que etapa estão os projetos.",
      },
    ],
    chamadaFinal: {
      titulo: "Vai construir, reformar ou ampliar?",
      descricao:
        "Informe o tipo de obra, a cidade e em que etapa estão os projetos. Enviamos uma proposta com etapas e prazos.",
    },
    tituloSeo: "Engenharia e Construção | Quadrat Engenharia e Topografia",
    descricaoSeo:
      "Obras de infraestrutura e edificações, com planejamento, orçamento, cronograma, controle de qualidade e ART de execução.",
  },
  {
    slug: "incorporacao",
    titulo: "Incorporação",
    grupo: "construir",
    descricaoCurta: "Desenvolvimento de empreendimentos imobiliários",
    apresentacao:
      "Desenvolvemos empreendimentos imobiliários, do estudo do terreno à entrega das unidades. Como dominamos a topografia, os projetos, as aprovações e a obra, cada etapa é conduzida com controle técnico.",
    cena: "incorporacao",
    secoes: [],
    processo: {
      titulo: "Como desenvolvemos um empreendimento",
      desenho: "processo-incorporacao",
      etapas: [
        {
          titulo: "Estudo do terreno",
          texto:
            "Levantamento topográfico, análise da matrícula, do zoneamento e das restrições ambientais, e estudo de viabilidade.",
        },
        {
          titulo: "Projetos e aprovações",
          texto:
            "Projeto urbanístico ou de edificação, projetos complementares, licenças, EIV e alvarás.",
        },
        {
          titulo: "Registro",
          texto:
            "Registro do memorial de incorporação no cartório, exigido antes da venda das unidades.",
        },
        {
          titulo: "Obra",
          texto: "Execução, acompanhamento e controle de qualidade.",
        },
        {
          titulo: "Entrega",
          texto:
            "Habite-se, averbação da construção e matrícula individual de cada unidade.",
        },
      ],
    },
    entregas: [
      "Estudo de viabilidade do terreno",
      "Projetos, licenças e alvarás",
      "Memorial de incorporação registrado no cartório",
      "Matrícula individual de cada unidade",
    ],
    dependeDeOrgaoPublico: true,
    paraOrcamento: [
      "Localização do terreno",
      "Matrícula do terreno, se tiver",
      "A ideia do empreendimento, mesmo que inicial",
    ],
    perguntas: [
      {
        id: "incorporacao-venda",
        pergunta: "Quando as unidades podem ser vendidas?",
        resposta:
          "Só depois que o memorial de incorporação é registrado no cartório de registro de imóveis, como determina a Lei nº 4.591/1964.",
      },
      {
        id: "incorporacao-memorial",
        pergunta: "O que é o memorial de incorporação?",
        resposta:
          "É o conjunto de documentos do empreendimento. Reúne, entre outros, o projeto aprovado, as especificações da obra e a divisão do terreno em frações ideais. Desde a Lei nº 14.382/2022, o registro do memorial e a instituição do condomínio são um ato único no cartório.",
      },
      {
        id: "incorporacao-afetacao",
        pergunta: "O que é patrimônio de afetação?",
        resposta:
          "É a separação entre os recursos do empreendimento e as demais atividades da incorporadora. Quando adotado, dá mais segurança a quem compra na planta.",
      },
    ],
    chamadaFinal: {
      titulo: "Tem um terreno para um empreendimento?",
      descricao:
        "Conte onde ele fica e o que você imagina construir ali. Enviamos uma proposta com etapas e prazos.",
    },
    tituloSeo: "Incorporação Imobiliária | Quadrat Engenharia e Topografia",
    descricaoSeo:
      "Desenvolvimento de empreendimentos imobiliários: estudo do terreno, projetos, aprovações, registro da incorporação, obra e entrega.",
  },
  {
    slug: "regularizacao-de-imoveis",
    titulo: "Regularização de imóveis",
    grupo: "regularizar",
    descricaoCurta:
      "Usucapião, retificação, desmembramento e averbação de construção",
    apresentacao:
      "Imóvel irregular é difícil de vender com segurança, financiar, dar em garantia ou partilhar. Identificamos o caminho certo para o seu caso e cuidamos de toda a parte técnica, do levantamento ao cartório.",
    cena: "regularizacao",
    casos: [
      {
        id: "reurb",
        situacao:
          "O bairro, loteamento ou condomínio foi ocupado sem aprovação ou sem registro",
        caminho: "REURB",
        destino: "/servicos/reurb",
      },
      {
        id: "usucapiao",
        situacao:
          "Tenho a posse do imóvel há muito tempo, mas não a escritura nem a matrícula",
        caminho: "Usucapião",
        destino: "#usucapiao",
      },
      {
        id: "retificacao-de-area",
        situacao: "As medidas da matrícula são diferentes do terreno real",
        caminho: "Retificação de área",
        destino: "#retificacao-de-area",
      },
      {
        id: "desmembramento-e-unificacao",
        situacao: "Preciso dividir um terreno ou juntar lotes vizinhos",
        caminho: "Desmembramento ou unificação",
        destino: "#desmembramento-e-unificacao",
      },
      {
        id: "regularizacao-da-construcao",
        situacao:
          "A casa ou a ampliação foi feita sem aprovação ou não consta na matrícula",
        caminho: "Regularização da construção",
        destino: "#regularizacao-da-construcao",
      },
      {
        id: "imoveis-rurais",
        situacao:
          "A propriedade rural tem limites imprecisos ou cadastros desatualizados",
        caminho: "Regularização rural",
        destino: "#imoveis-rurais",
      },
    ],
    secoes: [
      {
        id: "usucapiao",
        titulo: "Usucapião",
        texto:
          "Quem tem a posse de um imóvel por tempo suficiente, de forma contínua e sem contestação, pode se tornar proprietário. Elaboramos a planta e o memorial descritivo com ART e colhemos as assinaturas dos vizinhos de divisa. A parte jurídica é conduzida por advogado, o seu ou um parceiro indicado.",
        desenho: "usucapiao",
      },
      {
        id: "retificacao-de-area",
        titulo: "Retificação de área",
        texto:
          "Corrigimos a matrícula quando as medidas, a área ou as divisas não correspondem ao terreno real. Fazemos o levantamento, a planta e o memorial com ART, colhemos a concordância dos vizinhos e acompanhamos o processo até a averbação.",
        desenho: "retificacao-de-area",
      },
      {
        id: "desmembramento-e-unificacao",
        titulo: "Desmembramento, desdobro e unificação",
        texto:
          "Dividimos um terreno em dois ou mais imóveis, ou unimos lotes vizinhos em um só. Cuidamos do levantamento, do projeto, da aprovação na prefeitura e da abertura das novas matrículas.",
        desenho: "desmembramento-e-unificacao",
      },
      {
        id: "regularizacao-da-construcao",
        titulo: "Regularização e averbação da construção",
        texto:
          "Muitas casas e prédios foram construídos ou ampliados sem aprovação, ou nunca entraram na matrícula. Fazemos o levantamento do que existe, o projeto de regularização, a aprovação e o habite-se, e apoiamos a averbação no cartório.",
        desenho: "regularizacao-da-construcao",
      },
      {
        id: "imoveis-rurais",
        titulo: "Regularização de imóveis rurais",
        texto:
          "Reunimos o que a propriedade precisa para ficar em dia e apta para venda, partilha e crédito rural.",
        desenho: "imoveis-rurais",
        itens: [
          { titulo: "Georreferenciamento e certificação no INCRA" },
          { titulo: "Atualização do CCIR, o cadastro do imóvel no INCRA" },
          {
            titulo:
              "Apoio ao CAR, o cadastro ambiental, e à declaração do ITR",
          },
          { titulo: "Retificação de área e averbações no cartório" },
        ],
      },
    ],
    entregas: [
      "Planta e memorial descritivo com ART",
      "Projeto de regularização e habite-se, quando há construção",
      "Acompanhamento na prefeitura, no INCRA e no cartório",
      "Matrícula aberta ou atualizada",
    ],
    dependeDeOrgaoPublico: true,
    paraOrcamento: [
      "Matrícula, escritura ou contrato de compra, o que tiver",
      "Carnê do IPTU ou, em área rural, o CCIR",
      "Há quanto tempo você está no imóvel",
      "O que precisa resolver: venda, herança, financiamento ou obra",
    ],
    perguntas: [
      {
        id: "regularizacao-usucapiao-cartorio",
        pergunta: "A usucapião precisa passar pela Justiça?",
        resposta:
          "Nem sempre. Desde o Código de Processo Civil de 2015, o pedido pode ser feito direto no cartório de registro de imóveis, em geral mais rápido que na Justiça. Além da planta e do memorial, entra a ata notarial, que comprova o tempo de posse.",
      },
      {
        id: "regularizacao-tempo-posse",
        pergunta: "Quanto tempo de posse a usucapião exige?",
        resposta:
          "Depende da modalidade e das condições do imóvel. Quem confirma a modalidade de cada caso é o advogado.",
      },
      {
        id: "regularizacao-retificacao-cartorio",
        pergunta: "A retificação de área exige ação judicial?",
        resposta:
          "Ela pode ser feita direto no cartório, com base no artigo 213 da Lei de Registros Públicos (Lei nº 6.015/1973). Em imóveis rurais, costuma vir junto com o georreferenciamento e a certificação no INCRA.",
      },
      {
        id: "regularizacao-vizinho",
        pergunta: "E se um vizinho não assinar a planta?",
        resposta:
          "O cartório notifica esse vizinho. Isso vale tanto para a retificação que altera o perímetro ou a área quanto para a usucapião feita no cartório.",
      },
      {
        id: "regularizacao-apartamento",
        pergunta: "A usucapião de apartamento também precisa de planta?",
        resposta:
          "Unidades de condomínio ou de loteamento regular dispensam a planta e o memorial descritivo.",
      },
    ],
    chamadaFinal: {
      titulo: "O seu imóvel está irregular?",
      descricao:
        "Conte a situação. Identificamos o caminho e cuidamos da parte técnica. Enviamos uma proposta com etapas e prazos.",
    },
    tituloSeo: "Regularização de Imóveis | Quadrat Engenharia e Topografia",
    descricaoSeo:
      "Usucapião, retificação de área, desmembramento, unificação, averbação de construção e regularização de imóveis rurais.",
  },
  {
    slug: "reurb",
    titulo: "Regularização fundiária (REURB)",
    grupo: "regularizar",
    descricaoCurta:
      "Matrícula e título para quem vive em áreas sem aprovação ou registro",
    apresentacao:
      "A REURB incorpora bairros e loteamentos informais à cidade e garante o título de propriedade aos ocupantes. Já são mais de 2 mil lotes regularizados pela Quadrat por esse caminho.",
    cena: "reurb",
    secoes: [
      {
        id: "modalidades",
        titulo: "Duas modalidades",
        texto:
          "A modalidade depende do perfil dos moradores e define quem paga pelo processo.",
        itens: [
          {
            titulo: "REURB-S, de interesse social",
            texto:
              "Para núcleos ocupados principalmente por população de baixa renda. Os custos ficam com o poder público, que pode contratar empresas técnicas.",
            desenho: "reurb-s",
          },
          {
            titulo: "REURB-E, de interesse específico",
            texto:
              "Para os demais casos. É contratada e paga pelos interessados, como moradores, associações ou loteadores.",
            desenho: "reurb-e",
          },
        ],
      },
      {
        id: "quem-atendemos",
        titulo: "Quem atendemos",
        texto:
          "Prefeituras, associações de moradores e proprietários. Atuamos em São José dos Pinhais, na Região Metropolitana de Curitiba e em outros estados, conforme a lei e o procedimento de cada município.",
        desenho: "quem-atendemos",
      },
    ],
    processo: {
      titulo: "As cinco etapas da REURB",
      desenho: "processo-reurb",
      etapas: [
        {
          titulo: "Diagnóstico",
          texto:
            "Situação do núcleo, pesquisa das matrículas atingidas e apoio ao pedido na prefeitura.",
        },
        {
          titulo: "Levantamento",
          texto:
            "Medição de lotes, construções, ruas e áreas públicas, muitas vezes com apoio de drone.",
        },
        {
          titulo: "Projeto",
          texto:
            "Plantas, memoriais dos lotes, projeto urbanístico e estudos das situações jurídica, urbanística e ambiental.",
        },
        {
          titulo: "Aprovação",
          texto:
            "Acompanhamento na prefeitura até a Certidão de Regularização Fundiária (CRF).",
        },
        {
          titulo: "Registro",
          texto:
            "Apoio ao registro da certidão no cartório e à abertura da matrícula de cada lote.",
        },
      ],
    },
    entregas: [
      "Levantamento dos lotes, das construções e das ruas",
      "Projeto de regularização fundiária",
      "Memorial descritivo de cada lote",
      "Apoio até a Certidão de Regularização Fundiária (CRF) e o registro das matrículas",
    ],
    dependeDeOrgaoPublico: true,
    paraOrcamento: [
      "Localização do bairro ou loteamento",
      "Número aproximado de lotes ou de famílias",
      "Quem faz o pedido: prefeitura, associação ou proprietários",
    ],
    perguntas: [
      {
        id: "reurb-lei",
        pergunta: "Qual lei criou a REURB?",
        resposta:
          "A Lei nº 13.465/2017. Ela reúne medidas jurídicas, urbanísticas, ambientais e sociais para regularizar núcleos urbanos informais.",
      },
      {
        id: "reurb-titulo",
        pergunta: "O morador recebe a propriedade do lote?",
        resposta:
          "Ao final, cada ocupante pode receber o título do seu lote. Um dos instrumentos é a legitimação fundiária, que pode ser usada tanto na REURB-S quanto na REURB-E.",
      },
      {
        id: "reurb-sjp",
        pergunta: "Quem cuida da REURB em São José dos Pinhais?",
        resposta:
          "A Secretaria Municipal de Habitação tem um Departamento de Regularização Fundiária, responsável pela regularização dos assentamentos urbanos irregulares.",
      },
      {
        id: "reurb-parana",
        pergunta: "Existe programa estadual no Paraná?",
        resposta:
          "Sim. O Programa Regulariza Paraná (Lei Estadual nº 22.191/2024) facilita a transferência de áreas do Estado aos municípios para regularizar ocupações.",
      },
    ],
    chamadaFinal: {
      titulo: "As casas do seu bairro não têm matrícula?",
      descricao:
        "Conte onde fica e quantos lotes são, mesmo que seja uma estimativa. Enviamos uma proposta com etapas e prazos.",
    },
    tituloSeo:
      "REURB, Regularização Fundiária Urbana | Quadrat Engenharia e Topografia",
    descricaoSeo:
      "Regularização fundiária urbana (REURB-S e REURB-E): levantamento, projeto, aprovação e registro para prefeituras, associações e proprietários.",
  },
];

/** O que aparece resumido no seletor da página inicial: as etapas do processo ou, sem elas, as seções. */
export function listarDestaques(servico: RegistroServico): string[] {
  const origem = servico.processo?.etapas ?? servico.secoes;

  return origem.map((item) => item.titulo);
}

export function buscarServicoPorSlug(slug: string): RegistroServico | undefined {
  return LISTA_SERVICOS.find((servico) => servico.slug === slug);
}

/** Casos de regularização com o endereço completo, para uso fora da página do serviço. */
export function listarCasosRegularizacao(): CasoRegularizacao[] {
  const pagina = LISTA_SERVICOS.find(({ casos }) => casos);

  return (pagina?.casos ?? []).map((caso) => ({
    ...caso,
    destino: caso.destino.startsWith("#")
      ? `/servicos/${pagina?.slug}${caso.destino}`
      : caso.destino,
  }));
}

export function listarServicosPorGrupo(grupo: GrupoServico): RegistroServico[] {
  return LISTA_SERVICOS.filter((servico) => servico.grupo === grupo);
}
