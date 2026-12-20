import { PauseIcon, PlayIcon } from "@phosphor-icons/react";

interface PropriedadesBotaoPausa {
  pausado: boolean;
  aoAlternar: () => void;
}

export function BotaoPausa({ pausado, aoAlternar }: PropriedadesBotaoPausa) {
  return (
    <button
      type="button"
      onClick={aoAlternar}
      aria-label={pausado ? "Retomar a troca de fotos" : "Pausar a troca de fotos"}
      className="absolute top-4 right-4 inline-flex items-center justify-center w-11 h-11 text-white bg-tinta/55 border border-white/40 cursor-pointer transition-colors duration-150 hover:bg-tinta focus-visible:outline-white sm:right-6 lg:right-8 landscape:top-auto landscape:bottom-4"
    >
      {pausado ? (
        <PlayIcon size={18} weight="fill" aria-hidden="true" />
      ) : (
        <PauseIcon size={18} weight="fill" aria-hidden="true" />
      )}
    </button>
  );
}
