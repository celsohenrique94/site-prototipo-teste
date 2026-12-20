"use client";

import type { IdDesenho } from "@/lib/cabecalhos/cena";
import { useMaquete } from "@/lib/cabecalhos/use-maquete";
import { cn } from "@/lib/estilos";

const carregarDesenho = (id: IdDesenho) =>
  import("@/lib/cabecalhos/desenhos").then(({ DESENHOS }) => DESENHOS[id]);

interface PropriedadesDesenhoServico {
  id: IdDesenho;
  className?: string;
}

/** Maquete pequena que explica uma parte do serviço; toca quando aparece na tela. */
export function DesenhoServico({
  id,
  className,
}: PropriedadesDesenhoServico) {
  const { telaRef, situacao } = useMaquete(id, carregarDesenho);

  if (situacao === "indisponivel") return null;

  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative w-full max-h-[378px] aspect-[10/7] bg-papel",
        className
      )}
    >
      <canvas
        ref={telaRef}
        className={cn(
          "absolute inset-0 w-full h-full transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
          situacao === "pronta" ? "opacity-100" : "opacity-0"
        )}
      />
    </div>
  );
}
