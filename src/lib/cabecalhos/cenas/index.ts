import type { CenaCabecalho, IdCenaCabecalho } from "../cena";
import { aprovacoes } from "./aprovacoes";
import { construcao } from "./construcao";
import { contato } from "./contato";
import { incorporacao } from "./incorporacao";
import { projetos } from "./projetos";
import { regularizacao } from "./regularizacao";
import { reurb } from "./reurb";
import { servicos } from "./servicos";
import { sobre } from "./sobre";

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
};
