import type { CenaCabecalho, IdCenaCabecalho } from "../cena";
import { contato } from "./contato";
import { projetos } from "./projetos";
import { servicos } from "./servicos";
import { sobre } from "./sobre";

export const CENAS: Record<IdCenaCabecalho, CenaCabecalho> = {
  servicos,
  sobre,
  contato,
  projetos,
};
