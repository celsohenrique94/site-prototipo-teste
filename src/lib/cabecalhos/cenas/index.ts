import type { CenaCabecalho, IdCenaCabecalho } from "../cena";
import { acompanhamento } from "./acompanhamento";
import { aprovacoes } from "./aprovacoes";
import { construcao } from "./construcao";
import { contato } from "./contato";
import { incorporacao } from "./incorporacao";
import { mapeamento } from "./mapeamento";
import { projetos } from "./projetos";
import { regularizacao } from "./regularizacao";
import { reurb } from "./reurb";
import { segmentos } from "./segmentos";
import { servicos } from "./servicos";
import { sobre } from "./sobre";
import { topografia } from "./topografia";

export const CENAS: Record<IdCenaCabecalho, CenaCabecalho> = {
  servicos,
  sobre,
  contato,
  projetos,
  aprovacoes,
  construcao,
  incorporacao,
  regularizacao,
  reurb,
  topografia,
  mapeamento,
  acompanhamento,
  segmentos,
};
