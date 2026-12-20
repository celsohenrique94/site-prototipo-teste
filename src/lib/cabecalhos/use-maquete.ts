import { useEffect, useRef, useState } from "react";
import type { CenaCabecalho } from "./cena";

/** Baixa a animação e a toca na tela devolvida. `carregar` precisa ser uma função fixa, fora do componente. */
export function useMaquete<Id>(
  id: Id,
  carregar: (id: Id) => Promise<CenaCabecalho>
) {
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

    Promise.all([import("./motor"), carregar(id)])
      .then(([{ iniciarMotor }, cena]) => {
        if (desmontada) return;
        encerrar = iniciarMotor({ palco, tela, cena });
        setSituacao("pronta");
      })
      .catch(() => setSituacao("indisponivel"));

    return () => {
      desmontada = true;
      encerrar?.();
    };
  }, [id, carregar]);

  return { telaRef, situacao };
}
