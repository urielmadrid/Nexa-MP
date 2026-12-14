import type { Metadata } from "next";
import { Clock, MousePointerClick, ShieldCheck } from "lucide-react";
import Header from "@/src/components/layout/Header";
import Footer from "@/src/components/layout/Footer";
import FormularioDiagnostico from "@/src/components/formulario/FormularioDiagnostico";
import Reveal from "@/src/components/modelos/Reveal";
import { FORMULARIO_PUBLICO } from "@/src/lib/formulario/diagnostico";
import { NOME_SITE, SITE_URL } from "@/src/lib/site";

const TITULO_PAGINA = "Diagnóstico de presença digital";

export const metadata: Metadata = {
  title: TITULO_PAGINA,
  description: FORMULARIO_PUBLICO.descricao,
  // Página de captação: fica fora do Google por enquanto. Para indexar, troque para index: true e inclua em app/sitemap.ts.
  robots: { index: false, follow: true },
  alternates: { canonical: "/formulario" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: NOME_SITE,
    title: `${TITULO_PAGINA} | ${NOME_SITE}`,
    description: FORMULARIO_PUBLICO.descricao,
    url: `${SITE_URL}/formulario`,
  },
};

const SELOS = [
  { Icone: Clock, texto: "Cerca de 1 minuto" },
  { Icone: MousePointerClick, texto: "Só 4 passos rápidos" },
  { Icone: ShieldCheck, texto: "Sem cobrança" },
];

export default function FormularioPage() {
  return (
    <>
      <Header />
      <main id="conteudo" className="relative overflow-hidden bg-[#070707] text-white">
        <div className="nexa-grid absolute inset-0 opacity-20" aria-hidden="true" />
        <div className="nexa-orb -right-32 top-24 h-[380px] w-[380px]" aria-hidden="true" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_10%,rgba(255,106,0,.14),transparent_40%)]" aria-hidden="true" />

        <div className="relative mx-auto grid max-w-6xl gap-8 px-5 pb-20 pt-28 md:px-8 md:pt-36 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-14">
          <Reveal>
            <p className="nexa-label">diagnóstico rápido</p>
            <h1 className="nexa-display mt-4 text-4xl font-black leading-[.95] md:text-6xl">
              O que está <span className="text-brand-orange">travando</span> o seu negócio no digital?
            </h1>
            <p className="mt-4 max-w-md text-base leading-7 text-white/60">{FORMULARIO_PUBLICO.descricao}</p>
            {/* No celular os selos saem para o formulário aparecer logo na primeira tela; o próprio card repete "cerca de 1 minuto" e "sem cobrança". */}
            <ul className="mt-6 hidden flex-wrap gap-2 md:flex" aria-label="Como funciona">
              {SELOS.map(({ Icone, texto }) => (
                <li
                  key={texto}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[.04] px-3.5 py-2 text-xs font-semibold text-white/75"
                >
                  <Icone className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
                  {texto}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.1}>
            <FormularioDiagnostico />
            <p className="mt-4 text-center text-xs leading-5 text-white/35">
              Os dados informados são usados apenas para a Nexa MP retornar o seu contato, conforme a{" "}
              <a href="/politica-de-privacidade" className="underline underline-offset-4 hover:text-white">
                Política de Privacidade
              </a>
              .
            </p>
          </Reveal>
        </div>
      </main>
      <Footer />
    </>
  );
}
