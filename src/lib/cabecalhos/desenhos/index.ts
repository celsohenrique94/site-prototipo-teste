import type { CenaCabecalho, IdDesenho } from "../cena";
import { cadastral } from "./topografia/cadastral";
import { georreferenciamento } from "./topografia/georreferenciamento";
import { locacao } from "./topografia/locacao";
import { planialtimetrico } from "./topografia/planialtimetrico";
import { plantaEMemorial } from "./topografia/planta-e-memorial";
import { volumesDeTerra } from "./topografia/volumes-de-terra";

/** Desenhos que explicam cada parte do serviço, no miolo da página. */
export const DESENHOS: Record<IdDesenho, CenaCabecalho> = {
  planialtimetrico,
  cadastral,
  "planta-e-memorial": plantaEMemorial,
  "volumes-de-terra": volumesDeTerra,
  georreferenciamento,
  locacao,
};
