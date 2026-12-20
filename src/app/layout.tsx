import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";
import { BarraNavegacao } from "@/components/BarraNavegacao";
import { Rodape } from "@/components/Rodape";
import { BarraWhatsAppMobile } from "@/components/BarraWhatsAppMobile";
import { AvisoLgpd } from "@/components/AvisoLgpd";
import { DADOS_SITE, SEO_PAGINAS } from "@/content/site";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal"],
  display: "swap",
  preload: true,
  adjustFontFallback: true,
  variable: "--font-manrope",
  fallback: ["Manrope Fallback", "system-ui", "sans-serif"],
});

export const viewport: Viewport = {
  themeColor: "#1D277A",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(DADOS_SITE.urlSite),
  title: {
    default: SEO_PAGINAS.inicio.titulo,
    template: "%s",
  },
  description: SEO_PAGINAS.inicio.descricao,
  // Protótipo fora do Google. Trocar para true no lançamento, junto com a publicação no domínio oficial.
  robots: {
    index: false,
    follow: false,
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: DADOS_SITE.nomeMarca,
    images: [
      {
        url: "/images/servico-topografia.png",
        width: 1536,
        height: 1024,
        alt: "Equipe de topografia da Quadrat Engenharia e Topografia",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/images/servico-topografia.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={manrope.variable}>
      <body className="min-h-screen text-corpo bg-white antialiased">
        <a href="#conteudo-principal" className="pularParaConteudo">
          Ir para o conteúdo principal
        </a>
        <BarraNavegacao />
        {children}
        <Rodape />
        <BarraWhatsAppMobile />
        <AvisoLgpd />
      </body>
    </html>
  );
}
