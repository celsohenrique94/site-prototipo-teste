# Design System: Quadrat Engenharia e Topografia

Documento oficial de direção visual, tipografia, geometria, componentes e movimento do site da **Quadrat Engenharia e Topografia**. Serve como fonte única de verdade para qualquer evolução ou auditoria de interface, garantindo coerência de marca e eliminando padrões genéricos de template.

---

## 1. Visual Theme & Atmosphere

**Identidade:** Engenharia de precisão, presença sólida em campo e linguagem arquitetônica brasileira.

O site deve transmitir a segurança técnica de uma empresa que cuida do projeto ou do imóvel **do terreno ao registro**: mede, projeta, aprova, constrói e regulariza — no mesmo patamar institucional de grandes empresas de engenharia e infraestrutura (`Priner`, `TSE Engenharia`, `TPF Engenharia`). Por decisão do contratante, **não lista equipamentos nem cita marcas ou modelos**, e dá destaque à **regularização de imóveis**, conduzindo o visitante ao contato pelo WhatsApp de maneira natural e sem insistência.

- **Clima geral:** Sóbrio, preciso, fotográfico e arquitetônico.
- **Relação entre texto e imagem:** Conteúdo e fotografia trabalham envolvidos entre si (composições em largura total, sobreposições editoriais e contraste direto), nunca como “caixinhas soltas” desconectadas do contexto de campo.
- **Assinatura da marca:** Derivada diretamente do símbolo da Quadrat (`public/images/logo-quadrat.png`) — o prisma facetado em perspectiva azul cobalto acompanhado pela barra lateral preta e tipografia modular.

---

## 2. Color Palette & Roles

| Nome Descritivo | Hex | Papel Funcional |
| --- | --- | --- |
| **Azul Cobalto Quadrat** | `#1D277A` | Cor institucional primária extraída do prisma da logo. Usada em CTAs principais, destaques técnicos, blocos de impacto, barra ativa do menu e faixa de manifesto. |
| **Azul Cobalto Profundo** | `#131A57` | Estado de ênfase escura sobre elementos em Azul Cobalto quando necessário contraste adicional. |
| **Azul-noite** | `#141A38` | Cor estrutural principal: o Azul Cobalto da logo, bem escurecido. Sério sem a dureza do preto, que fica só na própria logo (`#0B0D14`). Usada em cabeçalhos de páginas internas, seção escura de segmentos, títulos principais, réguas estruturais de 2 px e bordas de definição. |
| **Grafite de Leitura** | `#252833` | Corpo de texto padrão em fundos claros. Alto contraste real, sem cinza lavado ou apagado. |
| **Ardósia Secundária** | `#4D5263` | Textos auxiliares, metadados de apoio e notas discretas em fundos claros. |
| **Branco Puro** | `#FFFFFF` | Superfície base limpa para seções de respiro, formulários, cards navegáveis e textos sobre fundos escuros. |
| **Mineral Claro** | `#F4F4F1` | Superfície clara quente e arquitetônica para alternância de seções (substitui o cinza-azulado genérico de templates SaaS). |
| **Mineral Estrutural** | `#EAEAE5` | Fundo neutro para áreas de imagem em carregamento ou placeholders técnicos discretos. |
| **Azul Névoa de Leitura** | `#C9D2F5` | Texto secundário de alta legibilidade sobre fundos em Azul-noite (`#141A38`) ou Azul Cobalto (`#1D277A`). |
| **Laranja de Campo** (em teste) | `#FF6B1A` | Só marca o que está sendo medido: varredura do drone, marcos do lote e avanço das animações. Nunca em botões, textos ou fundos. |
| **Verde Validação Técnica** | `#1F6B43` (fundo `#E6F4EC`) | Reservado exclusivamente a confirmações de estado positivo (ex.: validação do formulário). |
| **Verde Orçamento** | `#15803D` (hover `#166534`) | Só nos botões que abrem o WhatsApp: "Pedir orçamento", com o mesmo nome em todo o site, "Falar pelo WhatsApp", na página de Contato, e "Abrir resumo no WhatsApp", no fim do formulário. Exceção: no topo do site, no computador, "Pedir orçamento" tem só contorno Azul-noite sobre branco. |

---

## 3. Typography Rules

### Famílias Tipográficas
- **Fonte única (UI, títulos, corpo e números):** **Manrope** (`400`, `500`, `600`, `700`) — sem serifa, formal, geométrica com refinamento arquitetônico contemporâneo (evolução sutil sobre a Public Sans, mantendo a mesma seriedade institucional com leitura mais limpa e autoral).
- **Números de sequência (`01`, `02`):** grandes (30 px), em `600` e azuis: `#1D277A` sobre fundo claro, `#9EADF5` sobre fundo escuro ou cobalto. O site não usa fonte monoespaçada.

### Regras Tipográficas
- Texto corrido com 15 px ou mais. Selos, legendas e trilha com 13 px; só os nomes de etapa, em quatro ou cinco colunas no celular, usam 12 px.
- Sem itálico em toda a interface (`font-style: normal`).
- Títulos e subtítulos em `500`, com entreletra de no máximo `-0.02em`: o tom é firme, não agressivo. Botões em `600`; `700` só nos números de destaque.
- Títulos com `text-wrap: balance` e textos corridos com `text-wrap: pretty` para evitar palavras órfãs.
- Números de indicadores e tabelas sempre com `font-variant-numeric: tabular-nums`.
- Sem hífens soltos no meio de frases editoriais.

---

## 4. Geometry, Brand Signature & Anti-AI Rules

### Geometria da Marca (Preservar e Valorizar)
- **Cantos secos e arquitetônicos:** elementos estruturais, botões, inputs e painéis usam cantos retos (`rounded-none`), reforçando rigor geométrico de topografia e engenharia.
- **Corte chanfrado no canto superior direito (`.chanfro-quadrat`):** recorte diagonal de 16 px a 28 px no canto superior direito de blocos de destaque (sobreposição da apresentação, painel ativo de soluções e chamada final), simulando o ângulo em perspectiva do prisma da logo da Quadrat.
- **Silhueta do prisma da logo (`MarcaPrisma`):** inserida em baixa opacidade apenas em blocos escuros ou institucionais (`SecaoSegmentos` e `SecaoCtaFinal`) para envolver o conteúdo na identidade da marca sem competir com o texto.

### Regras Estritas Anti-IA (Proibido no Projeto)
- **Sem coordenadas geográficas decorativas na interface:** não exibir `25°32′ S · 49°12′ O` no Hero, Rodapé ou Menu Mobile. Usar apenas localização real legível (`São José dos Pinhais, PR`).
- **Sem sombras deslocadas estilo neobrutalista:** não usar `shadow-[5px_5px_0_0_...]` em cards ou avisos; elevação e destaque devem vir de contraste de borda em Azul-noite (`#141A38`), mudança limpa de superfície ou barra de acento em Azul Cobalto (`#1D277A`).
- **Sem caixas dentro de caixas:** nunca aninhar múltiplas bordas fechadas (foto com borda dentro de card com borda + tabela com borda). Fotos ficam sangradas em sua coluna; tabelas e listas usam régua superior de 2 px (`#141A38`) e divisórias horizontais sutis (`rgba(20, 26, 56, 0.16)`).
- **Sem selos em caixinha pastel acima de títulos:** quando um sobrescrito for necessário, usar tipografia limpa acompanhada da assinatura discreta de duas barras inclinadas apenas onde agregar hierarquia real (evitar repetição mecânica acima de cada título).
- **Sem blocos genéricos de SaaS ou conteúdo vazio:** sem mapa do Brasil, sem depoimentos vazios, sem mockups artificiais de software e sem excesso de botões de WhatsApp repetidos em toda seção.

---

## 5. Component Stylings

- **Cabeçalho (`BarraNavegacao`):** barra limpa fixa no topo, com o logo na versão horizontal (`public/images/logo-quadrat-horizontal.svg`: símbolo e, ao lado, o nome em tamanho de leitura), fundo branco translúcido, linha inferior nítida (`rgba(20, 26, 56, 0.18)`), rota ativa marcada por barra inferior de 2 px em Azul Cobalto (`#1D277A`) no computador e por faixa cheia nessa cor, com texto branco, no menu do celular, e um único CTA sóbrio à direita (contorno Azul-noite sobre branco), só a partir de 768 px: no celular o pedido de orçamento fica na barra fixa de baixo (`BarraWhatsAppMobile`).
- **Botões (`Botao`):** cantos retos, foco visível de 2 px em `#1D277A`, feedback físico sutil no clique (`scale(0.98)`). Primário em Azul Cobalto `#1D277A` escurecendo para `#141A38` no hover; secundário branco com borda `#141A38` invertendo para fundo `#141A38` no hover. Pedido de orçamento, que abre o WhatsApp, sempre em verde (`#15803D`, escurecendo para `#166534` no hover), em todo o site.
- **Lista de serviços (`ListaServicos`):** só tipografia, sem fotos: grupo à esquerda (Medir o terreno, Projetar e aprovar, Construir e incorporar, Regularizar o imóvel) e serviços à direita, com régua superior de 2 px e divisórias finas.
- **Cabeçalhos internos (`CabecalhoPagina`, `CabecalhoServico` e `CenaCabecalho`):** fundo `#141A38` com uma maquete branca que mostra o terreno num momento do trabalho (2D, `src/lib/cabecalhos/`, uma cena por arquivo): Serviços (o lote medido, projetado, construído e registrado, com os quatro grupos clicáveis), Sobre (o símbolo da marca erguido a partir dos pontos medidos e, quando ele assenta, o nome traçado no chão, como no logo), Contato (a equipe chega e marca o terreno), Topografia (a equipe mede ponto a ponto e o terreno vira planta), Mapeamento 3D (o drone varre a área e a nuvem de pontos vira modelo), Projetos de engenharia (as camadas se encaixam), Aprovações (a folha do projeto passa pelos órgãos e volta com os vistos), Acompanhamento (cada piso é medido e comparado com o projeto; o que está fora do lugar é corrigido antes da laje), Engenharia e Construção (da marcação ao telhado), Incorporação (o prédio se abre em unidades, cada uma com a sua matrícula), Regularização de imóveis (o único lote irregular da quadra é medido e a casa entra na matrícula) e REURB (a mesma cena da página inicial). A cena se dissolve no fundo por um gradiente que passa pelo Azul Cobalto, nunca por corte seco: a passagem é longa, em curva contínua (muitas paradas, para nenhuma emenda aparecer como linha), começa junto ao texto e termina onde o desenho principal aparece. No computador fica ao lado do texto; no celular, abaixo dele. Serviço com foto mantém a foto. Serviços, Sobre e Contato não usam selo acima do título.
- **Página de serviço (`ModeloPaginaServico`):** cabeçalho escuro com a maquete do próprio serviço (um teste confere se nenhuma se repete), seções com âncora própria, etapas numeradas em faixa Azul Cobalto (`SecaoEtapas`), com uma maquete que avança junto com elas, o bloco "O que você recebe" / "Para pedir o orçamento" (`EntregasServico`, duas listas com régua superior de 2 px, sem caixas) e leis e prazos no acordeão de perguntas. Cada serviço tem a sua própria chamada final. Na regularização, "Qual é o seu caso?" vem logo após o cabeçalho.
- **Desenhos do serviço (`DesenhoServico`):** maquetes pequenas no miolo da página, uma para cada parte do serviço (2D, `src/lib/cabecalhos/desenhos/`), sobre Mineral Claro `#F4F4F1` e sem borda. Quando cada item da seção tem o seu desenho, eles ficam em duas colunas, com o desenho acima do título; quando o desenho é da seção, o texto e a lista ficam à esquerda e ele, à direita. Ou todos os itens de uma seção têm desenho, ou nenhum, e toda seção tem o seu (testes conferem). Na Regularização de imóveis, as seções repetem as histórias de "Qual é o seu caso?" (`desenhos/casos.ts`).
- **Três frentes (em Quem somos):** três colunas clicáveis, sem caixa, cada uma com uma maquete em cima e régua de 2 px em `#141A38`. As três mostram o mesmo lote: medido, construído e com cada unidade registrada. No hover, régua e título passam a Azul Cobalto, com deslocamento discreto na seta.
- **Do terreno à obra (`SecaoCenaTerreno`):** cena 3D em cinco etapas, logo antes de "O que fazemos". Ocupa uma tela, toca sozinha e nunca prende a rolagem. As etapas são clicáveis. O fundo vai do escuro ao claro passando pelo azul.
- **Explorador de serviços (`SecaoSolucoes`):** lista à esquerda com números grandes em Manrope `600`, azuis, e estado ativo em `#141A38` + acento `#1D277A`; à direita, a maquete animada do serviço escolhido, a mesma do cabeçalho da página dele, com painel chanfrado na base. No celular, a maquete abre dentro do item tocado.
- **Qual é o seu caso? (`SecaoCasos`):** seis situações de regularização em faixa Azul Cobalto. A escolhida mostra uma maquete branca em quatro etapas clicáveis (2D, `src/lib/casos-imovel/`, uma cena por arquivo) e o link para a página do serviço. Laranja só na medição; azul-claro só no que ficou regular. No celular, a maquete abre logo abaixo da situação tocada. As medidas são de exemplo, calculadas pelo próprio desenho, e um teste confere se o texto repete os mesmos números.
- **Quem conta com a nossa engenharia (`SecaoSegmentos`):** um só território em maquete, com uma área para cada tipo de cliente (`src/lib/cabecalhos/cenas/segmentos.ts`). Cada área é medida em laranja e ganha vida enquanto a linha do item dela enche. Os nomes ficam escritos nas ruas, menos no celular, onde não se leriam. No celular, a lista mostra só os nomes, em duas colunas.
- **Por que a Quadrat (`SecaoPorQue`):** a folha do projeto, deitada, recebe a medição, os vistos dos órgãos, a assinatura da ART e o andamento, um para cada motivo da lista (`desenhos/inicio/por-que.ts`).
- **Acordeão (`AcordeaoPerguntas`):** baseado em `@radix-ui/react-accordion`, sem caixas individuais — lista contínua com régua superior de 2 px em `#141A38` e divisórias horizontais.
- **Formulário (`FormularioOrcamento`):** moldura única nítida em `#141A38` (2 px), inputs com cantos retos e borda escura definida, foco nítido em `#1D277A`, validação inline sem alertas nativos. O serviço nunca vem escolhido: começa em "Escolha um serviço" e aceita "Ainda não sei".
- **Aviso de cookies (`AvisoLgpd`):** no celular, faixa de ponta a ponta encostada na barra de orçamento, com texto de 13 px e os dois botões lado a lado, do mesmo tamanho; a partir de 640 px, cartão no canto inferior direito.
- **Rodapé (`Rodape`):** compacto, fundo Mineral Claro (`#F4F4F1`), linha superior de 2 px em `#141A38`, serviços organizados em 2 colunas enxutas, ícones de Instagram e Facebook abaixo do e-mail (na cor do texto, nunca no topo do site) e barra inferior em linha única sem coordenadas decorativas.

---

## 6. Motion Philosophy (Emil Kowalski)

Todo movimento precisa ter **propósito funcional**, respeitar a **frequência de uso** e preservar a sobriedade da identidade Quadrat:

- **Curva padrão de saída (enter/state):** `cubic-bezier(0.22, 1, 0.36, 1)` (desaceleração firme e natural, nunca `linear` ou `ease-in`).
- **Durações calibradas:**
  - Micro-interações frequentes (hover de links, botões, seleção de abas): `150 ms` a `200 ms`.
  - Transições de estado interativo (troca de solução no explorador, abertura de acordeão, menu mobile): `220 ms` a `280 ms`.
  - Revelações de destaque (Hero inicial): até `500 ms`, uma única vez.
  - Cena do terreno (`SecaoCenaTerreno`): cerca de 24 s, toca uma vez quando metade dela está à vista, pausa fora da tela e para na obra pronta; escolher uma etapa leva até ela em cerca de 1 s; parada, mostra "Ver de novo", que volta ao começo e toca outra vez; com `prefers-reduced-motion`, mostra direto o quadro final e o de cada etapa. O véu atrás do texto é desenhado dentro da cena, não em CSS: gradiente semitransparente sobre o fundo claro deixa listras.
  - Maquetes dos cabeçalhos (`CenaCabecalho`): de 5 a 11 s, tocam uma vez ao abrir a página e param no resultado; com `prefers-reduced-motion`, mostram direto o quadro final.
  - Maquetes dos casos (`SecaoCasos`): cerca de 11 s, tocam uma vez quando entram na tela e param no resultado; com `prefers-reduced-motion`, mostram direto o quadro final de cada etapa.
- **Sem excesso de fade-in ao rolar:** evitar envolver cada seção e cada card em animações de scroll repetitivas (`whileInView` em todo bloco faz o site parecer artificial e lento para quem rola rápido). Priorizar fluidez real nas **interações que o usuário aciona** (seletor de soluções com crossfade suave, acordeão fluido, feedback tátil de clique).
- **Performance e acessibilidade:** animar prioritariamente `transform` e `opacity`, evitar animações que bloqueiem interrupção do usuário e respeitar rigorosamente `prefers-reduced-motion`.

---

## 7. Layout Principles

- **Largura máxima de conteúdo:** `1280px` (`max-w-7xl`), com respiro horizontal progressivo (`16px` mobile → `24px` tablet → `32px` desktop).
- **Alternância limpa de atmosferas na Home:**
  1. Abertura fotográfica (`#141A38` + duas fotos reais que se alternam a cada 7 s, dissolvidas no azul-noite), só com título curto, uma linha de apoio e um botão para os serviços. Com a tela deitada, as fotos ficam à direita do texto; com ela em pé, em cima, com o texto embaixo. Há botão de pausa, e com `prefers-reduced-motion` fica só a primeira foto
  2. Apresentação e números (`#F4F4F1` + foto real + bloco chanfrado `#1D277A`)
  3. Cena do terreno à obra (de `#141A38` a `#F4F4F1`, encerrada com a frase da marca)
  4. Explorador interativo dos nove serviços (`#FFFFFF` + palco escuro)
  5. Por que a Quadrat (`#F4F4F1` + folha do projeto ao lado da lista)
  6. Qual é o seu caso? (`#1D277A` + maquete branca), só depois de a empresa se apresentar
  7. Segmentos atendidos (`#141A38` + um território com os sete clientes)
  8. Chamada final chanfrada (`#FFFFFF` envolvendo bloco `#141A38`)
- **Conversão para WhatsApp sem excesso:** presente apenas nos pontos de decisão naturais (cabeçalho fixo no computador, páginas de serviço/contato, CTA final e barra mobile). A abertura da Home não pede contato: primeiro a empresa se apresenta.
