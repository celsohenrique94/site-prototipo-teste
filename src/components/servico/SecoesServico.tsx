import type { SecaoServico } from "@/content/catalogo/servicos";

interface PropriedadesSecoesServico {
  secoes: SecaoServico[];
}

export function SecoesServico({ secoes }: PropriedadesSecoesServico) {
  if (secoes.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 py-12 sm:px-6 md:py-16 lg:px-8">
      <div className="flex flex-col gap-12 md:gap-16">
        {secoes.map((secao) => (
          <div
            key={secao.id}
            id={secao.id}
            className="grid grid-cols-1 gap-x-12 gap-y-4 scroll-mt-24 pt-5 border-t-2 border-tinta lg:grid-cols-12"
          >
            <h2 className="titulo3 text-tinta lg:col-span-5">
              {secao.titulo}
            </h2>

            <div className="lg:col-span-7">
              <p className="corpoDestaque text-corpo">{secao.texto}</p>

              {secao.itens && (
                <ul className="mt-6 border-t border-tinta/15 divide-y divide-tinta/15">
                  {secao.itens.map((item) => (
                    <li key={item.titulo} className="py-3.5">
                      <p className="subtitulo3 text-tinta">{item.titulo}</p>
                      {item.texto && (
                        <p className="mt-0.5 corpo3 text-corpo">{item.texto}</p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
