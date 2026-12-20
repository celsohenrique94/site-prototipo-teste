import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CONTEUDO_INICIO } from "@/content/paginas/inicio";
import { IMAGEM_COMPARTILHAMENTO } from "@/content/site";

describe("imagens que pesam na primeira visita", () => {
  it.each(CONTEUDO_INICIO.hero.fotos)(
    "a foto da abertura $imagem tem no máximo 300 KB",
    ({ imagem }) => {
      const foto = readFileSync(`public${imagem}`);

      expect(foto.byteLength).toBeLessThanOrEqual(300 * 1024);
    }
  );

  it("a imagem de compartilhamento tem 1200 x 630 e no máximo 300 KB", () => {
    const imagem = readFileSync(`public${IMAGEM_COMPARTILHAMENTO.url}`);

    expect([imagem.readUInt32BE(16), imagem.readUInt32BE(20)]).toEqual([
      IMAGEM_COMPARTILHAMENTO.width,
      IMAGEM_COMPARTILHAMENTO.height,
    ]);
    expect(imagem.byteLength).toBeLessThanOrEqual(300 * 1024);
  });
});
