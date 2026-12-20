"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  obterConsentimentoArmazenado,
  salvarConsentimento,
} from "@/lib/rastreamento";
import { classeBotao } from "@/components/ui/Botao";

export function AvisoLgpd() {
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    const consentimentoAtual = obterConsentimentoArmazenado();
    if (!consentimentoAtual) {
      const idQuadro = window.requestAnimationFrame(() => setVisivel(true));
      return () => window.cancelAnimationFrame(idQuadro);
    }
  }, []);

  if (!visivel) return null;

  return (
    <aside
      role="dialog"
      aria-label="Aviso de cookies conforme a LGPD"
      className="fixed inset-x-0 bottom-[calc(4rem+2px)] z-40 px-4 py-3 bg-white border-t border-tinta shadow-lg sm:right-6 sm:bottom-20 sm:left-auto sm:max-w-[420px] sm:p-5 sm:border md:bottom-6"
    >
      <p className="legendaMonoMedia uppercase tracking-wider text-tinta">
        Privacidade e cookies (LGPD)
      </p>
      <p className="mt-1 text-xs leading-normal text-pretty text-ardosia sm:mt-2 sm:text-sm sm:leading-[1.55]">
        Utilizamos cookies essenciais para o funcionamento do site e, mediante
        sua autorização, medição de cliques para melhorar o atendimento.
        Consulte nossa{" "}
        <Link
          href="/politica-de-privacidade"
          className="font-semibold text-cobalto underline underline-offset-4 hover:text-tinta"
        >
          Política de Privacidade
        </Link>
        .
      </p>

      <div className="grid grid-cols-2 gap-2 mt-3 sm:flex sm:flex-wrap sm:items-center sm:gap-3 sm:mt-4">
        <button
          type="button"
          onClick={() => {
            salvarConsentimento("aceito");
            setVisivel(false);
          }}
          className={classeBotao({
            variante: "primario",
            tamanho: "sm",
            className: "max-sm:px-0",
          })}
        >
          Aceitar cookies
        </button>
        <button
          type="button"
          onClick={() => {
            salvarConsentimento("essencial");
            setVisivel(false);
          }}
          className={classeBotao({
            variante: "secundario",
            tamanho: "sm",
            className: "max-sm:px-0",
          })}
        >
          Apenas essenciais
        </button>
      </div>
    </aside>
  );
}
