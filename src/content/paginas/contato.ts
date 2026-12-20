import { LISTA_SERVICOS } from "@/content/catalogo/servicos";

export const SERVICO_INDEFINIDO = "Ainda não sei";

export const CONTEUDO_CONTATO = {
  opcoesServicoFormulario: [
    ...LISTA_SERVICOS.map((servico) => servico.titulo),
    SERVICO_INDEFINIDO,
  ],
  tituloPerguntas: "Perguntas frequentes",
  introducaoPerguntas:
    "As principais dúvidas sobre orçamento, prazo, visita de campo e documentos.",
  perguntas: [
    {
      id: "contato-preco",
      pergunta: "Do que depende o preço do orçamento?",
      resposta:
        "Do tipo de serviço, do tamanho e do acesso ao terreno, da situação dos documentos do imóvel e do que precisa ser entregue ao final.",
    },
    {
      id: "contato-prazo",
      pergunta: "Qual é o prazo de entrega?",
      resposta:
        "O prazo é definido na proposta, etapa por etapa. Processos que passam por prefeitura, órgão ambiental, INCRA ou cartório dependem também do tempo de análise de cada um.",
    },
    {
      id: "contato-fora-pr",
      pergunta: "A Quadrat atende fora do Paraná?",
      resposta:
        "Sim. Embora nossa base esteja em São José dos Pinhais, PR, atendemos obras e empreendimentos em todo o território nacional, com histórico de atuação em 7 estados.",
    },
    {
      id: "contato-visita-campo",
      pergunta: "Como funciona a visita de campo?",
      resposta:
        "Depois que a proposta é aprovada, agendamos a ida da equipe técnica. Em campo, medimos o terreno, registramos o que for necessário e conferimos tudo antes de encerrar.",
    },
    {
      id: "contato-precisao",
      pergunta: "O que significa precisão centimétrica na prática?",
      resposta:
        "Significa que as medidas do terreno ficam corretas na casa dos centímetros, o que evita retrabalho no projeto, na obra e no cartório. A precisão de cada trabalho é definida na proposta, conforme a finalidade e a norma técnica aplicável.",
    },
    {
      id: "contato-documentos",
      pergunta: "Quais documentos eu recebo ao final do serviço?",
      resposta:
        "Depende do serviço: plantas, memoriais, projetos e estudos em formatos como PDF e DWG, sempre com ART. Em aprovações e regularizações, também o documento final, como alvará, habite-se ou matrícula atualizada.",
    },
    {
      id: "contato-dados",
      pergunta: "Como são tratados os dados e arquivos do meu projeto?",
      resposta:
        "Todas as plantas, coordenadas, matrículas e documentos compartilhados são mantidos em sigilo técnico e utilizados exclusivamente para a execução do serviço contratado.",
    },
    {
      id: "contato-cancelamento",
      pergunta: "Como funciona cancelamento ou reagendamento?",
      resposta:
        "Reagendamentos por clima ou logística de canteiro são combinados diretamente com nossa equipe técnica com antecedência. Condições específicas de cancelamento ficam claras na proposta comercial.",
    },
    {
      id: "contato-so-topografia",
      pergunta: "Posso contratar somente o serviço de topografia?",
      resposta:
        "Sim. Topografia, Engenharia e Construção e Incorporação podem ser contratadas juntas ou separadamente.",
    },
  ],
} as const;
