import Image from "next/image";
import Link from "next/link";
import { CONTEUDO_INICIO } from "@/content/paginas/inicio";
import { Selo } from "@/components/ui/Selo";
import { classeBotao } from "@/components/ui/Botao";

export function SecaoApresentacao() {
  const { apresentacao, numeros } = CONTEUDO_INICIO;

  return (
    <section aria-labelledby="about-home-heading" className="bg-papel">
      <div className="max-w-7xl mx-auto px-4 py-14 sm:px-6 md:py-20 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Fotografia real + faixa editorial sobreposta */}
          <div className="lg:col-span-6">
            <div className="relative">
              <div className="relative overflow-hidden w-full aspect-[4/3] bg-tinta">
                <Image
                  src={apresentacao.imagem}
                  alt={apresentacao.textoAlternativoImagem}
                  fill
                  loading="lazy"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-center"
                />
              </div>

              {/* Bloco geométrico chanfrado sobreposto à imagem */}
              <div className="chanfro-quadrat-sm relative z-10 mt-4 p-5 bg-cobalto text-white sm:w-[82%] sm:-mt-14 sm:ml-auto sm:p-6">
                <p className="legendaMonoMedia uppercase tracking-wider text-azulGelo">
                  {numeros.titulo}
                </p>
                <div className="grid grid-cols-2 gap-4 mt-3">
                  {numeros.destaques.map((item) => (
                    <div key={item.rotulo}>
                      <p className="numeroIndicadorDestaque text-white">
                        {item.valor}
                      </p>
                      <p className="mt-1 corpo6 text-azulTextoClaro">
                        {item.rotulo}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Texto institucional envolvido */}
          <div className="lg:col-span-6">
            <Selo tom="azul">{apresentacao.sobretitulo}</Selo>
            <h2
              id="about-home-heading"
              className="mt-3 titulo2 text-tinta"
            >
              {apresentacao.titulo}
            </h2>

            <div className="flex flex-col gap-4 mt-5">
              {apresentacao.paragrafos.map((paragrafo, indice) => (
                <p key={indice} className="corpo3 text-corpo">
                  {paragrafo}
                </p>
              ))}
            </div>

            {/* Demais indicadores integrados diretamente na leitura */}
            <dl className="grid grid-cols-[1fr_1fr_2fr] gap-4 mt-7 pt-6 border-t-2 border-tinta">
              {numeros.demais.map((item) => (
                <div key={item.rotulo}>
                  <dd className="text-2xl font-bold tracking-tight text-cobalto sm:text-3xl">
                    {item.valor}
                  </dd>
                  <dt className="mt-1 text-xs leading-4 text-ardosiaClara sm:text-sm sm:leading-5">
                    {item.rotulo}
                  </dt>
                </div>
              ))}
            </dl>
            <p className="mt-4 legendaMono text-ardosiaClara">
              {numeros.observacao}
            </p>

            <div className="mt-7">
              <Link
                href="/sobre"
                className={classeBotao({ variante: "secundario", tamanho: "sm" })}
              >
                <span>{apresentacao.rotuloBotao}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
