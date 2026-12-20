import { SERVICO_INDEFINIDO } from "@/content/paginas/contato";
import type { ValoresFormulario } from "@/lib/validacao-formulario-orcamento";

export function montarMensagemOrcamento(valores: ValoresFormulario): string {
  const pedido =
    valores.servico === SERVICO_INDEFINIDO
      ? "Preciso de ajuda para saber qual serviço contratar"
      : `Gostaria de solicitar um orçamento de ${valores.servico}`;
  const mensagem = valores.mensagem.trim();
  const observacao = mensagem ? `. Observação: ${mensagem}` : "";

  return `Olá, equipe da Quadrat. Meu nome é ${valores.nome}. ${pedido} em ${valores.cidadeEstado}${observacao}.`;
}
