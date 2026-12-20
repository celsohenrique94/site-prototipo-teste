import { CONTEUDO_INICIO } from "@/content/paginas/inicio";
import { DesenhoServico } from "@/components/servico/DesenhoServico";
import { Selo } from "@/components/ui/Selo";

export function SecaoPorQue() {
  const { porQue } = CONTEUDO_INICIO;

  return (
    <section aria-labelledby="home-why-heading" className="bg-papel">
      <div className="grid grid-cols-1 gap-10 max-w-7xl mx-auto px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <div className="lg:col-span-5">
          <Selo tom="azul">{porQue.sobretitulo}</Selo>
          <h2 id="home-why-heading" className="mt-3 titulo2 text-tinta">
            {porQue.titulo}
          </h2>
          <div className="mt-6 lg:mt-8">
            <DesenhoServico id={porQue.desenho} />
          </div>
        </div>

        <ul className="border-t-2 border-tinta divide-y divide-tinta/15 lg:col-span-7">
          {porQue.itens.map((item, indice) => (
            <li
              key={item.titulo}
              className="relative grid grid-cols-1 gap-x-8 gap-y-1.5 py-6 sm:grid-cols-5"
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -top-0.5 h-0.5 origin-left bg-campo"
                style={{ transform: `scaleX(var(--etapa-${indice}, 0))` }}
              />
              <h3 className="titulo4 text-tinta sm:col-span-2">
                {item.titulo}
              </h3>
              <p className="corpo3 text-corpo sm:col-span-3">{item.texto}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
