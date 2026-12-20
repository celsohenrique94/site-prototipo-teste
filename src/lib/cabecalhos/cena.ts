import type { Ponto } from "@/lib/casos-imovel/geometria";
import type { Maquete } from "@/lib/casos-imovel/maquete";

export type IdCenaCabecalho =
  | "servicos"
  | "sobre"
  | "contato"
  | "projetos"
  | "aprovacoes"
  | "construcao"
  | "incorporacao"
  | "regularizacao"
  | "reurb"
  | "topografia"
  | "mapeamento"
  | "acompanhamento"
  | "segmentos";

/** Cenas que ocupam a faixa toda e se fundem no fundo; as outras flutuam sobre ele. */
export const CENAS_COM_VEU: ReadonlySet<IdCenaCabecalho> = new Set([
  "servicos",
  "sobre",
  "contato",
  "regularizacao",
] as const);

export interface Vista {
  giro: number;
  inclinacao: number;
  /** Quantos metros da cena cabem na largura reservada para ela. */
  largura: number;
  foco: Ponto;
  /** Quanto a cena desce na tela, em metros. */
  descida?: number;
  /** Quanto a cena acompanha o mouse, de 0 a 1. */
  soltura?: number;
}

export interface CenaCabecalho {
  duracao: number;
  /** Instante em que termina cada etapa mostrada no cabeçalho. */
  fins?: number[];
  calcularVista: (tempo: number, compacta: boolean) => Vista;
  desenhar: (maquete: Maquete, tempo: number, compacta: boolean) => void;
}

/** Desenhos do miolo das páginas. */
export type IdDesenho =
  | "planialtimetrico"
  | "cadastral"
  | "planta-e-memorial"
  | "volumes-de-terra"
  | "georreferenciamento"
  | "locacao"
  | "voo-de-drone"
  | "laser-scanning"
  | "batimetria"
  | "drenagem"
  | "terraplenagem"
  | "pavimentacao"
  | "urbanistico"
  | "arquitetonico"
  | "aprovacao-de-projetos"
  | "alvaras"
  | "licenca-de-terraplenagem"
  | "licenca-ambiental"
  | "impacto-de-vizinhanca"
  | "medicao-de-servicos"
  | "fiscalizacao"
  | "infraestrutura"
  | "edificacoes"
  | "gestao-da-obra"
  | "do-alvara-a-averbacao"
  | "processo-incorporacao"
  | "usucapiao"
  | "retificacao-de-area"
  | "desmembramento-e-unificacao"
  | "regularizacao-da-construcao"
  | "imoveis-rurais"
  | "reurb-s"
  | "reurb-e"
  | "quem-atendemos"
  | "processo-reurb"
  | "frente-topografia"
  | "frente-engenharia"
  | "frente-incorporacao"
  | "processo-sobre"
  | "por-que";
