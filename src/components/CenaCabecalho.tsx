"use client";

import { useEffect, useRef, useState } from "react";
import { CENAS_COM_VEU, type IdCenaCabecalho } from "@/lib/cabecalhos/cena";
import { cn } from "@/lib/estilos";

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
  const telaRef = useRef<HTMLCanvasElement>(null);
  const [situacao, setSituacao] = useState<
    "carregando" | "pronta" | "indisponivel"
  >("carregando");

  useEffect(() => {
    const tela = telaRef.current;
    // A seção inteira acompanha o mouse e recebe o andamento das etapas.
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
        situacao === "pronta" ? "opacity-100" : "opacity-0",
        className
      )}
    >
      <canvas ref={telaRef} className="block w-full h-full" />
      {comVeu && <div className="veu-cabecalho absolute inset-0" />}
    </div>
  );
}
