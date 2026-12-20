import type { IdCaso } from "@/content/catalogo/servicos";
import type { Cena } from "../maquete";
import { cenaDesmembramento } from "./desmembramento-e-unificacao";
import { cenaRural } from "./imoveis-rurais";
import { cenaConstrucao } from "./regularizacao-da-construcao";
import { cenaRetificacao } from "./retificacao-de-area";
import { cenaReurb } from "./reurb";
import { cenaUsucapiao } from "./usucapiao";

export const CENAS: Record<IdCaso, Cena> = {
  reurb: cenaReurb,
  usucapiao: cenaUsucapiao,
  "retificacao-de-area": cenaRetificacao,
  "desmembramento-e-unificacao": cenaDesmembramento,
  "regularizacao-da-construcao": cenaConstrucao,
  "imoveis-rurais": cenaRural,
};
