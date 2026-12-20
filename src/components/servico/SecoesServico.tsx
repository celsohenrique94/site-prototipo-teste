import type { ItemSecaoServico, SecaoServico } from "@/content/catalogo/servicos";
import { DesenhoServico } from "@/components/servico/DesenhoServico";

interface PropriedadesSecoesServico {
  secoes: SecaoServico[];
}

interface PropriedadesItens {
  itens: ItemSecaoServico[];
}

function ListaDeItens({ itens }: PropriedadesItens) {
  return (
    <ul className="mt-6 border-t border-tinta/15 divide-y divide-tinta/15">
      {itens.map((item) => (
        <li key={item.titulo} className="py-3.5">
          <p className="subtitulo3 text-tinta">{item.titulo}</p>
          {item.texto && (
            <p className="mt-0.5 corpo3 text-corpo">{item.texto}</p>
          )}
        </li>
      ))}
    </ul>
  );
}

function ItensDesenhados({ itens }: PropriedadesItens) {
  return (
    <ul className="grid grid-cols-1 gap-x-8 gap-y-10 mt-4 md:grid-cols-2 lg:col-span-12">
      {itens.map((item) => (
        <li key={item.titulo}>
          {item.desenho && <DesenhoServico id={item.desenho} />}
          <p className="mt-4 subtitulo3 text-tinta">{item.titulo}</p>
          {item.texto && (
            <p className="max-w-[56ch] mt-0.5 corpo3 text-corpo">
              {item.texto}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}

export function SecoesServico({ secoes }: PropriedadesSecoesServico) {
  if (secoes.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 py-12 sm:px-6 md:py-16 lg:px-8">
      <div className="flex flex-col gap-12 md:gap-16">
        {secoes.map(({ id, titulo, texto, itens, desenho }) => {
          const possuiItensDesenhados = itens?.some((item) => item.desenho);
          return (
            <div
              key={id}
              id={id}
              className="grid grid-cols-1 gap-x-12 gap-y-4 scroll-mt-24 pt-5 border-t-2 border-tinta lg:grid-cols-12"
            >
              {desenho ? (
                <>
                  <div className="lg:col-span-5">
                    <h2 className="titulo3 text-tinta">{titulo}</h2>
                    <p className="mt-4 corpoDestaque text-corpo">{texto}</p>
                    {itens && <ListaDeItens itens={itens} />}
                  </div>
                  <div className="mt-2 lg:col-span-7 lg:mt-0">
                    <DesenhoServico id={desenho} />
                  </div>
                </>
              ) : (
                <>
                  <h2 className="titulo3 text-tinta lg:col-span-5">{titulo}</h2>
                  <div className="lg:col-span-7">
                    <p className="corpoDestaque text-corpo">{texto}</p>
                    {itens && !possuiItensDesenhados && (
                      <ListaDeItens itens={itens} />
                    )}
                  </div>
                </>
              )}
              {itens && possuiItensDesenhados && (
                <ItensDesenhados itens={itens} />
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
