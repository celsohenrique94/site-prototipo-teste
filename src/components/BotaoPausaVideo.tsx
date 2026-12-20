import { useCallback, useSyncExternalStore, type RefObject } from "react";
import { PauseIcon, PlayIcon } from "@phosphor-icons/react";

interface PropriedadesBotaoPausaVideo {
  videoRef: RefObject<HTMLVideoElement | null>;
}

export function BotaoPausaVideo({ videoRef }: PropriedadesBotaoPausaVideo) {
  const acompanharVideo = useCallback(
    (avisar: () => void) => {
      const video = videoRef.current;
      video?.addEventListener("play", avisar);
      video?.addEventListener("pause", avisar);
      return () => {
        video?.removeEventListener("play", avisar);
        video?.removeEventListener("pause", avisar);
      };
    },
    [videoRef]
  );
  // Lê o próprio vídeo: o navegador pode barrar o início automático, como no modo de economia de bateria.
  const pausado = useSyncExternalStore(
    acompanharVideo,
    () => videoRef.current?.paused ?? false,
    () => false
  );

  const alternar = () => {
    if (pausado) void videoRef.current?.play();
    else videoRef.current?.pause();
  };

  return (
    <button
      type="button"
      onClick={alternar}
      aria-label={pausado ? "Reproduzir vídeo" : "Pausar vídeo"}
      className="absolute right-4 bottom-4 inline-flex items-center justify-center w-11 h-11 text-white bg-tinta/55 border border-white/40 cursor-pointer transition-colors duration-150 hover:bg-tinta focus-visible:outline-white sm:right-6 lg:right-8"
    >
      {pausado ? (
        <PlayIcon size={18} weight="fill" aria-hidden="true" />
      ) : (
        <PauseIcon size={18} weight="fill" aria-hidden="true" />
      )}
    </button>
  );
}
