import { CenaCabecalho } from "@/components/CenaCabecalho";
import { TrilhaNavegacao, type ItemTrilha } from "@/components/TrilhaNavegacao";
import type { IdCenaCabecalho } from "@/lib/cabecalhos/cena";

interface PropriedadesCabecalhoPagina {
  itensTrilha: ItemTrilha[];
  titulo: string;
  introducao: string;
  cena: IdCenaCabecalho;
  children?: React.ReactNode;
}

export function CabecalhoPagina({
  itensTrilha,
  titulo,
  introducao,
  cena,
  children,
}: PropriedadesCabecalhoPagina) {
  return (
    <section className="relative overflow-hidden bg-tinta text-white">
      <div className="relative z-10 max-w-7xl mx-auto px-4 pt-8 pb-6 sm:px-6 md:pt-10 lg:min-h-[440px] lg:px-8 lg:pb-14">
        <TrilhaNavegacao tom="escuro" itens={itensTrilha} />
        <h1 className="max-w-[620px] titulo1 text-white lg:max-w-[min(620px,50%)]">
          {titulo}
        </h1>
        <p className="max-w-[500px] mt-4 corpoDestaque text-azulGelo lg:max-w-[min(500px,46%)]">
          {introducao}
        </p>
        {children}
      </div>
      <CenaCabecalho id={cena} comVeu />
    </section>
  );
}
