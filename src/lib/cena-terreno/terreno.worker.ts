import { criarTerreno } from "./terreno";

self.onmessage = ({ data: telaPequena }: MessageEvent<boolean>) => {
  const terreno = criarTerreno(telaPequena);
  self.postMessage(terreno, {
    transfer: [
      terreno.nuvem.buffer,
      terreno.malha.buffer,
      terreno.volumes.buffer,
      terreno.planta.buffer,
    ],
  });
};
