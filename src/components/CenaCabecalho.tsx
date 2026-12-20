"use client";

import { useEffect, useRef, useState } from "react";
import type { IdCenaCabecalho } from "@/lib/cabecalhos/cena";
import { cn } from "@/lib/estilos";

interface PropriedadesCenaCabecalho {
  id: IdCenaCabecalho;
  /** Funde a cena no fundo escuro; dispensado quando a maquete já flutua sobre ele. */
  comVeu?: boolean;
}

/** Maquete animada do cabeçalho: abaixo do texto no celular, ao lado dele no computador. */
export function CenaCabecalho({
  id,
  comVeu = false,
}: PropriedadesCenaCabecalho) {
  const telaRef = useRef<HTMLCanvasElement>(null);
  const [situacao, setSituacao] = useState<
    "carregando" | "pronta" | "indisponivel"
  >("carregando");

  useEffect(() => {
    const tela = telaRef.current;
    // O cabeçalho inteiro acompanha o mouse e recebe o andamento das etapas.
    const palco = tela?.closest("section");
    if (!tela || !palco) return;

    let desmontada = false;
    let encerrar: (() => void) | undefined;

    import("@/lib/cabecalhos/motor")
      .then(({ iniciarMotor }) => {
        if (desmontada) return;
        encerrar = iniciarMotor({ palco, tela, id });
        setSituacao("pronta");
      })
      .catch(() => setSituacao("indisponivel"));

    return () => {
      desmontada = true;
      encerrar?.();
    };
  }, [id]);

  if (situacao === "indisponivel") return null;

  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative h-[250px] transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:h-[340px] lg:absolute lg:inset-0 lg:h-auto",
        situacao === "pronta" ? "opacity-100" : "opacity-0"
      )}
    >
      <canvas ref={telaRef} className="block w-full h-full" />
      {comVeu && <div className="veu-cabecalho absolute inset-0" />}
    </div>
  );
}
