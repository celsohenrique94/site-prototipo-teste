"use client";

import { CENAS_COM_VEU, type IdCenaCabecalho } from "@/lib/cabecalhos/cena";
import { useMaquete } from "@/lib/cabecalhos/use-maquete";
import { cn } from "@/lib/estilos";

const carregarCena = (id: IdCenaCabecalho) =>
  import("@/lib/cabecalhos/cenas").then(({ CENAS }) => CENAS[id]);

interface PropriedadesCenaCabecalho {
  id: IdCenaCabecalho;
  /** Gradiente que dissolve a cena no fundo, para haver texto ao lado. */
  comVeu?: boolean;
  className?: string;
}

/** Maquete animada. No cabeçalho, fica abaixo do texto no celular e ao lado dele no computador. */
export function CenaCabecalho({
  id,
  comVeu = CENAS_COM_VEU.has(id),
  className,
}: PropriedadesCenaCabecalho) {
  const { telaRef, situacao } = useMaquete(id, carregarCena);

  if (situacao === "indisponivel") return null;

  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative h-[250px] transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:h-[340px] lg:absolute lg:inset-0 lg:h-auto",
        situacao === "pronta" ? "opacity-100" : "opacity-0",
        className
      )}
    >
      <canvas ref={telaRef} className="block w-full h-full" />
      {comVeu && <div className="veu-cabecalho absolute inset-0" />}
    </div>
  );
}
