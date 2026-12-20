import type { CenaCabecalho, IdDesenho } from "../cena";
import { fiscalizacao } from "./acompanhamento/fiscalizacao";
import { medicaoDeServicos } from "./acompanhamento/medicao-de-servicos";
import { alvaras } from "./aprovacoes/alvaras";
import { aprovacaoDeProjetos } from "./aprovacoes/aprovacao-de-projetos";
import { impactoDeVizinhanca } from "./aprovacoes/impacto-de-vizinhanca";
import { licencaAmbiental } from "./aprovacoes/licenca-ambiental";
import { licencaDeTerraplenagem } from "./aprovacoes/licenca-de-terraplenagem";
import {
  desmembramentoEUnificacao,
  imoveisRurais,
  regularizacaoDaConstrucao,
  retificacaoDeArea,
  usucapiao,
} from "./casos";
import { doAlvaraAAverbacao } from "./engenharia/do-alvara-a-averbacao";
import { edificacoes } from "./engenharia/edificacoes";
import { gestaoDaObra } from "./engenharia/gestao-da-obra";
import { infraestrutura } from "./engenharia/infraestrutura";
import { processoIncorporacao } from "./incorporacao/processo";
import { porQue } from "./inicio/por-que";
import { batimetria } from "./mapeamento/batimetria";
import { laserScanning } from "./mapeamento/laser-scanning";
import { vooDeDrone } from "./mapeamento/voo-de-drone";
import { arquitetonico } from "./projetos/arquitetonico";
import { drenagem } from "./projetos/drenagem";
import { pavimentacao } from "./projetos/pavimentacao";
import { terraplenagem } from "./projetos/terraplenagem";
import { urbanistico } from "./projetos/urbanistico";
import { processoReurb } from "./reurb/processo";
import { quemAtendemos } from "./reurb/quem-atendemos";
import { reurbE } from "./reurb/reurb-e";
import { reurbS } from "./reurb/reurb-s";
import {
  frenteEngenharia,
  frenteIncorporacao,
  frenteTopografia,
} from "./sobre/frentes";
import { processoSobre } from "./sobre/processo";
import { cadastral } from "./topografia/cadastral";
import { georreferenciamento } from "./topografia/georreferenciamento";
import { locacao } from "./topografia/locacao";
import { planialtimetrico } from "./topografia/planialtimetrico";
import { plantaEMemorial } from "./topografia/planta-e-memorial";
import { volumesDeTerra } from "./topografia/volumes-de-terra";

/** Desenhos que explicam o trabalho, no miolo das páginas. */
export const DESENHOS: Record<IdDesenho, CenaCabecalho> = {
  planialtimetrico,
  cadastral,
  "planta-e-memorial": plantaEMemorial,
  "volumes-de-terra": volumesDeTerra,
  georreferenciamento,
  locacao,
  "voo-de-drone": vooDeDrone,
  "laser-scanning": laserScanning,
  batimetria,
  drenagem,
  terraplenagem,
  pavimentacao,
  urbanistico,
  arquitetonico,
  "aprovacao-de-projetos": aprovacaoDeProjetos,
  alvaras,
  "licenca-de-terraplenagem": licencaDeTerraplenagem,
  "licenca-ambiental": licencaAmbiental,
  "impacto-de-vizinhanca": impactoDeVizinhanca,
  "medicao-de-servicos": medicaoDeServicos,
  fiscalizacao,
  infraestrutura,
  edificacoes,
  "gestao-da-obra": gestaoDaObra,
  "do-alvara-a-averbacao": doAlvaraAAverbacao,
  "processo-incorporacao": processoIncorporacao,
  usucapiao,
  "retificacao-de-area": retificacaoDeArea,
  "desmembramento-e-unificacao": desmembramentoEUnificacao,
  "regularizacao-da-construcao": regularizacaoDaConstrucao,
  "imoveis-rurais": imoveisRurais,
  "reurb-s": reurbS,
  "reurb-e": reurbE,
  "quem-atendemos": quemAtendemos,
  "processo-reurb": processoReurb,
  "frente-topografia": frenteTopografia,
  "frente-engenharia": frenteEngenharia,
  "frente-incorporacao": frenteIncorporacao,
  "processo-sobre": processoSobre,
  "por-que": porQue,
};
