/** Endereços do site antigo, já conhecidos pelo Google, levados às páginas atuais. */
export const REDIRECIONAMENTOS = [
  ["/tecnologia", "/servicos"],
  ["/servicos/laser-scanning", "/servicos/mapeamento-3d#laser-scanning"],
  ["/servicos/batimetria", "/servicos/mapeamento-3d#batimetria"],
  ["/servicos/inspecoes-com-drone", "/servicos/mapeamento-3d#aerofotogrametria"],
  ["/servicos/georreferenciamento", "/servicos/topografia#georreferenciamento"],
  ["/servicos/locacao-de-obras", "/servicos/topografia#locacao-de-obras"],
].map(([source, destination]) => ({ source, destination, permanent: true }));
