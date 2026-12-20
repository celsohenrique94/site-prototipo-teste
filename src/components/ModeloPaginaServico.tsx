"use client";

import { SecaoCtaFinal } from "@/components/SecaoCtaFinal";
import { SecaoEtapas } from "@/components/SecaoEtapas";
import { CabecalhoServico } from "@/components/servico/CabecalhoServico";
import { CasosRegularizacao } from "@/components/servico/CasosRegularizacao";
import { EntregasServico } from "@/components/servico/EntregasServico";
import { SecoesServico } from "@/components/servico/SecoesServico";
import { PerguntasServico } from "@/components/servico/PerguntasServico";
import { OutrosServicos } from "@/components/servico/OutrosServicos";
import { LISTA_SERVICOS, type RegistroServico } from "@/content/catalogo/servicos";

interface PropriedadesModeloPaginaServico {
  servico: RegistroServico;
}

export function ModeloPaginaServico({
  servico,
}: PropriedadesModeloPaginaServico) {
  const outrosServicos = LISTA_SERVICOS.filter(
    (item) => item.slug !== servico.slug
  );

  return (
    <main id="conteudo-principal" className="bg-white">
      <CabecalhoServico servico={servico} />
      {servico.casos && <CasosRegularizacao casos={servico.casos} />}
      <SecoesServico secoes={servico.secoes} />
      {servico.processo && (
        <SecaoEtapas
          titulo={servico.processo.titulo}
          etapas={servico.processo.etapas}
          desenho={servico.processo.desenho}
        />
      )}
      <EntregasServico servico={servico} />
      <PerguntasServico perguntas={servico.perguntas} />

      <SecaoCtaFinal
        chamada={servico.chamadaFinal}
        assuntoWhatsApp={servico.titulo}
        origemRastreamento={`service_final_${servico.slug}`}
      />

      <OutrosServicos servicos={outrosServicos} />
    </main>
  );
}
