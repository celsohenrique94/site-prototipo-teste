/** Pincel falso: anota os textos e os números que não dariam para desenhar. */
export function criarPincelFalso() {
  const textos: string[] = [];
  const invalidos: string[] = [];
  const anotar = (nome: string, valor: unknown) => {
    if (typeof valor === "number" && !Number.isFinite(valor)) {
      invalidos.push(nome);
    }
  };
  const ctx = new Proxy({} as Record<string, unknown>, {
    get(alvo, nome: string) {
      if (nome in alvo) return alvo[nome];
      if (nome === "globalAlpha") return 1;
      return (...valores: unknown[]) => {
        valores.forEach((valor) => anotar(nome, valor));
        if (nome === "arc" && Number(valores[2]) < 0) invalidos.push("raio");
        if (nome === "fillText") textos.push(String(valores[0]));
        if (nome === "getTransform") return { a: 1 };
        if (nome === "createLinearGradient") return { addColorStop() {} };
      };
    },
    set(alvo, nome: string, valor) {
      anotar(nome, valor);
      alvo[nome] = valor;
      return true;
    },
  });
  return {
    ctx: ctx as unknown as CanvasRenderingContext2D,
    textos,
    invalidos,
  };
}
