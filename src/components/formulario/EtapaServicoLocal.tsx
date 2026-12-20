import { ArrowRightIcon } from "@phosphor-icons/react";
import { CONTEUDO_CONTATO } from "@/content/paginas/contato";
import type {
  ErrosFormulario,
  ValoresFormulario,
} from "@/lib/validacao-formulario-orcamento";
import { CLASSE_CAMPO } from "./campo-formulario";

interface PropriedadesEtapaServicoLocal {
  valores: ValoresFormulario;
  erros: ErrosFormulario;
  aoAlterar: (alteracao: Partial<ValoresFormulario>) => void;
  aoLimparErro: (campo: keyof ErrosFormulario) => void;
  aoAvancar: () => void;
}

export function EtapaServicoLocal({
  valores,
  erros,
  aoAlterar,
  aoLimparErro,
  aoAvancar,
}: PropriedadesEtapaServicoLocal) {
  return (
    <>
      <div>
        <label htmlFor="campo-servico" className="block subtitulo4 text-grafite">
          Tipo de serviço
        </label>
        <select
          id="campo-servico"
          name="servico"
          value={valores.servico}
          onChange={(evento) => {
            aoAlterar({ servico: evento.target.value });
            if (erros.servico) aoLimparErro("servico");
          }}
          aria-invalid={Boolean(erros.servico)}
          aria-describedby={erros.servico ? "erro-campo-servico" : undefined}
          className={CLASSE_CAMPO}
        >
          <option value="" disabled>
            Escolha um serviço
          </option>
          {CONTEUDO_CONTATO.opcoesServicoFormulario.map((opcao) => (
            <option key={opcao} value={opcao}>
              {opcao}
            </option>
          ))}
        </select>
        {erros.servico && (
          <p
            id="erro-campo-servico"
            role="alert"
            className="mt-1.5 corpo6 font-medium text-erro"
          >
            {erros.servico}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="campo-cidade" className="block subtitulo4 text-grafite">
          Cidade e estado do projeto
        </label>
        <input
          id="campo-cidade"
          name="cidadeEstado"
          type="text"
          autoComplete="address-level2"
          placeholder="Ex.: São José dos Pinhais, PR"
          value={valores.cidadeEstado}
          onChange={(evento) => {
            aoAlterar({ cidadeEstado: evento.target.value });
            if (erros.cidadeEstado) aoLimparErro("cidadeEstado");
          }}
          aria-invalid={Boolean(erros.cidadeEstado)}
          aria-describedby={
            erros.cidadeEstado ? "erro-campo-cidade" : undefined
          }
          className={CLASSE_CAMPO}
        />
        {erros.cidadeEstado && (
          <p
            id="erro-campo-cidade"
            role="alert"
            className="mt-1.5 corpo6 font-medium text-erro"
          >
            {erros.cidadeEstado}
          </p>
        )}
      </div>

      <div className="pt-2">
        <button
          type="button"
          onClick={aoAvancar}
          className="inline-flex items-center gap-2 min-h-12 px-6 py-3 botaoMedio text-white bg-cobalto border border-tinta transition-colors duration-150 hover:bg-tinta"
        >
          <span>Continuar</span>
          <ArrowRightIcon size={18} weight="regular" aria-hidden="true" />
        </button>
      </div>
    </>
  );
}
