"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Lock, MessageCircle } from "lucide-react";
import { CONTATO, linkEmail, linkWhatsApp } from "@/src/lib/data/contato";
import { FORMULARIO_PUBLICO } from "@/src/lib/formulario/diagnostico";
import type { ErrosPorCampo, Pergunta, RespostasBrutas } from "@/src/lib/formulario/tipos";
import { perguntaVisivel, validarPerguntas } from "@/src/lib/formulario/validar";
import { useMovimentoReduzido } from "@/src/lib/modoSite";

/**
 * Formulário curto da página /formulario: 4 passos.
 *   1) segmento, 2) meta de faturamento com tráfego pago: um toque e a tela avança sozinha;
 *   3) tem Instagram / página de vendas (pode marcar mais de uma, então tem botão "Continuar");
 *   4) nome completo, WhatsApp, e-mail e o aceite.
 * As perguntas vêm de FORMULARIO_PUBLICO (src/lib/formulario/diagnostico.ts) e a validação é a mesma do servidor
 * (src/lib/formulario/validar.ts). O envio vai para /api/formulario.
 */

const ETAPAS = FORMULARIO_PUBLICO.etapas;
const ULTIMA = ETAPAS.length - 1;

/** O formulário pede WhatsApp e e-mail, então o canal de contato já começa em "ambos" (campo oculto). */
const RESPOSTAS_INICIAIS: RespostasBrutas = { valores: { canal_preferido: "ambos" }, outros: {} };

/** Pausa depois do toque, para a pessoa ver a opção marcada antes de a tela avançar. */
const ATRASO_AVANCO_MS = 240;

// text-base (16 px) evita o zoom automático do iPhone ao tocar no campo.
const CAMPO =
  "mt-2 w-full rounded-xl border border-white/10 bg-white/[.05] px-4 py-3.5 text-base text-white outline-none transition-colors placeholder:text-white/30 focus:border-brand-orange focus-visible:ring-2 focus-visible:ring-brand-orange/40";

type Estado = "parado" | "enviando" | "enviado" | "limite" | "falhou";

function lista(valor: string | string[] | undefined): string[] {
  return Array.isArray(valor) ? valor : valor ? [valor] : [];
}

/** Cópia dos erros sem o do campo informado. */
function semErro(erros: ErrosPorCampo, codigo: string): ErrosPorCampo {
  if (!(codigo in erros)) return erros;
  const resto = { ...erros };
  delete resto[codigo];
  return resto;
}

/** Máscara do telefone brasileiro enquanto digita: (53) 99999-9999. */
function formatarTelefone(texto: string): string {
  let d = texto.replace(/\D/g, "");
  if (d.startsWith("55") && d.length > 11) d = d.slice(2);
  d = d.slice(0, 11);
  if (d.length === 0) return "";
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

function atributosDoCampo(p: Pergunta): { type: string; inputMode?: "text" | "email" | "tel"; autoComplete: string } {
  if (p.campoLead === "email") return { type: "email", inputMode: "email", autoComplete: "email" };
  if (p.campoLead === "whatsapp") return { type: "tel", inputMode: "tel", autoComplete: "tel" };
  if (p.campoLead === "nome") return { type: "text", autoComplete: "name" };
  if (p.campoLead === "empresa") return { type: "text", autoComplete: "organization" };
  return { type: "text", autoComplete: "off" };
}

function CampoPergunta({
  pergunta,
  brutas,
  erro,
  semRotulo,
  onValor,
  onOutro,
  aoToque,
}: {
  pergunta: Pergunta;
  brutas: RespostasBrutas;
  erro: string | undefined;
  /** O título da etapa já diz a pergunta: o rótulo fica só para leitores de tela. */
  semRotulo?: boolean;
  onValor: (codigo: string, valor: string | string[]) => void;
  onOutro: (codigo: string, texto: string) => void;
  /** Chamado quando a pessoa ESCOLHE uma opção com o dedo ou o mouse (não com as setas do teclado). */
  aoToque?: () => void;
}) {
  const id = `campo-${pergunta.codigo}`;
  const valor = brutas.valores[pergunta.codigo];
  const porPonteiro = useRef(false);
  const rotulo = (
    <>
      {pergunta.rotulo}
      {pergunta.obrigatoria ? (
        <span className="text-brand-orange"> *</span>
      ) : (
        <span className="font-normal text-white/35"> (opcional)</span>
      )}
    </>
  );
  const apoio = pergunta.apoio ? <p className="mt-1 text-xs leading-5 text-white/40">{pergunta.apoio}</p> : null;
  const mensagemErro = erro ? (
    <p id={`${id}-erro`} role="alert" className="mt-2 text-xs font-medium text-brand-orange">
      {erro}
    </p>
  ) : null;

  if (pergunta.tipo === "texto_curto" || pergunta.tipo === "texto_longo") {
    const texto = typeof valor === "string" ? valor : "";
    const ehWhatsapp = pergunta.campoLead === "whatsapp";
    const comum = {
      id: `${id}-entrada`,
      value: texto,
      maxLength: pergunta.maxCaracteres,
      placeholder: pergunta.placeholder,
      "aria-required": pergunta.obrigatoria,
      "aria-invalid": erro !== undefined,
      "aria-describedby": erro ? `${id}-erro` : undefined,
    };
    return (
      <div id={id}>
        <label htmlFor={`${id}-entrada`} className="block text-sm font-semibold text-white/85">
          {rotulo}
        </label>
        {apoio}
        {pergunta.tipo === "texto_longo" ? (
          <textarea
            {...comum}
            rows={4}
            onChange={(e: ChangeEvent<HTMLTextAreaElement>) => onValor(pergunta.codigo, e.target.value)}
            className={`${CAMPO} resize-y leading-6`}
          />
        ) : (
          <input
            {...comum}
            {...atributosDoCampo(pergunta)}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              onValor(pergunta.codigo, ehWhatsapp ? formatarTelefone(e.target.value) : e.target.value)
            }
            className={CAMPO}
          />
        )}
        {mensagemErro}
      </div>
    );
  }

  const unica = pergunta.tipo === "escolha_unica";
  const marcadas = lista(valor);
  const opcoes = pergunta.opcoes ?? [];
  const pedeTexto = opcoes.find((o) => o.pedeTexto && marcadas.includes(o.codigo));
  // Opções curtas (ex.: segmentos) ficam em duas colunas; as longas, uma por linha.
  const duasColunas = opcoes.length > 4 && opcoes.every((o) => o.rotulo.length <= 16);

  function alternar(codigo: string) {
    if (unica) {
      onValor(pergunta.codigo, codigo);
      return;
    }
    const opcao = opcoes.find((o) => o.codigo === codigo);
    if (marcadas.includes(codigo)) {
      onValor(pergunta.codigo, marcadas.filter((c) => c !== codigo));
    } else if (opcao?.exclusiva) {
      onValor(pergunta.codigo, [codigo]);
    } else {
      onValor(pergunta.codigo, [...marcadas.filter((c) => !opcoes.find((o) => o.codigo === c)?.exclusiva), codigo]);
    }
  }

  return (
    <fieldset id={id} className="min-w-0 border-0 p-0" aria-describedby={erro ? `${id}-erro` : undefined}>
      <legend className={semRotulo ? "sr-only" : "block p-0 text-sm font-semibold text-white/85"}>{rotulo}</legend>
      {!semRotulo && apoio}
      <div className={`${semRotulo ? "" : "mt-3 "}grid gap-2.5 ${duasColunas ? "grid-cols-2" : ""}`}>
        {opcoes.map((o) => {
          const marcado = marcadas.includes(o.codigo);
          return (
            <label
              key={o.codigo}
              onPointerDown={() => {
                porPonteiro.current = true;
              }}
              className="relative block cursor-pointer"
            >
              <input
                type={unica ? "radio" : "checkbox"}
                name={pergunta.codigo}
                value={o.codigo}
                checked={marcado}
                onChange={() => alternar(o.codigo)}
                onKeyDown={() => {
                  porPonteiro.current = false;
                }}
                onClick={() => {
                  // Só avança sozinho quando foi um toque/clique. Com o teclado, as setas trocam a opção sem sair da tela.
                  if (unica && porPonteiro.current && !o.pedeTexto) aoToque?.();
                }}
                className="peer sr-only"
              />
              <span
                className={`flex h-full items-center gap-3 rounded-2xl border px-4 py-3.5 transition-all peer-focus-visible:ring-2 peer-focus-visible:ring-brand-orange active:scale-[.99] md:hover:-translate-y-0.5 ${
                  marcado
                    ? "border-brand-orange bg-brand-orange/15 shadow-[0_0_30px_rgba(255,106,0,.18)]"
                    : "border-white/10 bg-white/[.04] hover:border-brand-orange/50 hover:bg-white/[.07]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`grid h-5 w-5 shrink-0 place-items-center border transition-colors ${unica ? "rounded-full" : "rounded-md"} ${
                    marcado ? "border-brand-orange bg-brand-orange text-white" : "border-white/25 text-transparent"
                  }`}
                >
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
                <span className={`block min-w-0 flex-1 text-[15px] font-semibold leading-snug ${marcado ? "text-white" : "text-white/85"}`}>{o.rotulo}</span>
              </span>
            </label>
          );
        })}
      </div>
      {pedeTexto && (
        <label className="mt-3 block text-xs font-semibold text-white/70">
          Conte qual
          <input
            type="text"
            value={brutas.outros[pergunta.codigo] ?? ""}
            maxLength={pergunta.maxCaracteres}
            placeholder={pergunta.placeholder}
            onChange={(e: ChangeEvent<HTMLInputElement>) => onOutro(pergunta.codigo, e.target.value)}
            className={CAMPO}
          />
        </label>
      )}
      {mensagemErro}
    </fieldset>
  );
}

export default function FormularioDiagnostico() {
  const reduzir = useMovimentoReduzido();
  const [etapa, setEtapa] = useState(0);
  const [direcao, setDirecao] = useState(1);
  const [brutas, setBrutas] = useState<RespostasBrutas>(RESPOSTAS_INICIAIS);
  const [erros, setErros] = useState<ErrosPorCampo>({});
  const [aceite, setAceite] = useState(false);
  const [erroAceite, setErroAceite] = useState(false);
  const [isca, setIsca] = useState("");
  const [estado, setEstado] = useState<Estado>("parado");
  const [codigoEnvio, setCodigoEnvio] = useState("");
  const tituloRef = useRef<HTMLHeadingElement>(null);
  const primeiraEtapa = useRef(true);
  const temporizador = useRef<number | null>(null);

  // Ao trocar de etapa, o foco vai para o título (leitores de tela anunciam a nova etapa).
  useEffect(() => {
    if (primeiraEtapa.current) {
      primeiraEtapa.current = false;
      return;
    }
    tituloRef.current?.focus();
  }, [etapa]);

  // Depois de enviar, o foco vai para o título da mensagem de confirmação.
  useEffect(() => {
    if (estado === "enviado") tituloRef.current?.focus();
  }, [estado]);

  // Ao sair da página, cancela o avanço automático que ainda estiver esperando.
  useEffect(
    () => () => {
      if (temporizador.current !== null) window.clearTimeout(temporizador.current);
    },
    [],
  );

  const atual = ETAPAS[etapa];
  const nome = lista(brutas.valores.nome)[0] ?? "";

  function definirValor(codigo: string, valor: string | string[]) {
    setBrutas((b) => {
      const proximo: RespostasBrutas = { valores: { ...b.valores, [codigo]: valor }, outros: { ...b.outros } };
      // Ao sair da opção "Outra", o complemento digitado deixa de valer.
      const pergunta = ETAPAS.flatMap((e) => e.perguntas).find((p) => p.codigo === codigo);
      const aindaPede = (pergunta?.opcoes ?? []).some((o) => o.pedeTexto && lista(valor).includes(o.codigo));
      if (!aindaPede) delete proximo.outros[codigo];
      return proximo;
    });
    setErros((e) => semErro(e, codigo));
  }

  function definirOutro(codigo: string, texto: string) {
    setBrutas((b) => ({ valores: b.valores, outros: { ...b.outros, [codigo]: texto } }));
    setErros((e) => semErro(e, codigo));
  }

  function focarPrimeiroErro(codigos: string[]) {
    window.setTimeout(() => {
      for (const codigo of codigos) {
        const alvo = document.getElementById(`campo-${codigo}`)?.querySelector<HTMLElement>("input, textarea");
        if (alvo) {
          alvo.focus();
          return;
        }
      }
    }, 0);
  }

  function irPara(destino: number) {
    if (temporizador.current !== null) {
      window.clearTimeout(temporizador.current);
      temporizador.current = null;
    }
    setDirecao(destino > etapa ? 1 : -1);
    setEtapa(destino);
  }

  /** Toque numa opção do primeiro passo: marca e, depois de uma pausa curta, segue para o próximo. */
  function avancarPorToque() {
    if (etapa >= ULTIMA) return;
    if (temporizador.current !== null) window.clearTimeout(temporizador.current);
    temporizador.current = window.setTimeout(
      () => {
        temporizador.current = null;
        setDirecao(1);
        setEtapa((e) => Math.min(e + 1, ULTIMA));
      },
      reduzir ? 0 : ATRASO_AVANCO_MS,
    );
  }

  async function enviar() {
    setEstado("enviando");
    const params = new URLSearchParams(window.location.search);
    let referrer = "";
    try {
      if (document.referrer) {
        const url = new URL(document.referrer);
        referrer = url.origin + url.pathname;
      }
    } catch {
      /* sem referrer válido */
    }
    try {
      const resposta = await fetch("/api/formulario", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          valores: brutas.valores,
          outros: brutas.outros,
          aceite,
          website: isca,
          origem: {
            pagina: window.location.pathname,
            referrer,
            utmSource: params.get("utm_source") ?? "",
            utmMedium: params.get("utm_medium") ?? "",
            utmCampaign: params.get("utm_campaign") ?? "",
            utmTerm: params.get("utm_term") ?? "",
            utmContent: params.get("utm_content") ?? "",
          },
        }),
      });
      if (resposta.ok) {
        const dados: { id?: string } = await resposta.json().catch(() => ({}));
        setCodigoEnvio(typeof dados.id === "string" ? dados.id.slice(0, 8).toUpperCase() : "");
        setEstado("enviado");
        return;
      }
      if (resposta.status === 400) {
        const dados: { campos?: ErrosPorCampo } = await resposta.json().catch(() => ({}));
        if (dados.campos && Object.keys(dados.campos).length > 0) {
          const codigos = Object.keys(dados.campos);
          const alvo = ETAPAS.findIndex((e) => e.perguntas.some((p) => codigos.includes(p.codigo)));
          setErros(dados.campos);
          if (alvo >= 0) irPara(alvo);
          focarPrimeiroErro(codigos);
          setEstado("parado");
          return;
        }
      }
      setEstado(resposta.status === 429 ? "limite" : "falhou");
    } catch {
      setEstado("falhou");
    }
  }

  function avancar(evento?: FormEvent) {
    evento?.preventDefault();
    if (estado === "enviando") return;
    const novosErros = validarPerguntas(atual.perguntas, brutas);
    const aceiteFaltando = etapa === ULTIMA && !aceite;
    setErros(novosErros);
    setErroAceite(aceiteFaltando);
    if (Object.keys(novosErros).length > 0) {
      focarPrimeiroErro(atual.perguntas.map((p) => p.codigo).filter((c) => c in novosErros));
      return;
    }
    if (aceiteFaltando) return;
    if (etapa < ULTIMA) {
      irPara(etapa + 1);
      return;
    }
    void enviar();
  }

  const movimento = reduzir
    ? { initial: false as const, animate: { opacity: 1 }, exit: { opacity: 1 }, transition: { duration: 0 } }
    : {
        initial: { opacity: 0, x: 24 * direcao },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -24 * direcao },
        transition: { duration: 0.2 },
      };

  if (estado === "enviado") {
    const primeiroNome = nome.split(/\s+/)[0];
    return (
      <div className="rounded-3xl border border-brand-orange/30 bg-[#0c0c0c] p-7 shadow-[0_0_80px_rgba(255,106,0,.14),0_30px_100px_rgba(0,0,0,.5)] md:p-9">
        <span className="grid h-12 w-12 place-items-center rounded-2xl border border-brand-orange/40 bg-brand-orange/10 text-brand-orange">
          <Check className="h-6 w-6" strokeWidth={3} aria-hidden="true" />
        </span>
        <h2 ref={tituloRef} tabIndex={-1} className="nexa-display mt-6 text-3xl font-black leading-[1.02] text-white outline-none md:text-4xl">
          Recebemos as suas respostas{primeiroNome ? `, ${primeiroNome}` : ""}.
        </h2>
        <p className="mt-4 text-sm leading-7 text-white/60">
          A Nexa MP vai analisar o que você respondeu e entrar em contato pelo WhatsApp ou pelo e-mail que você informou. Se preferir adiantar a conversa, pode escrever agora também.
        </p>
        {codigoEnvio && (
          <p className="mt-5 font-mono text-[11px] uppercase tracking-[.18em] text-white/35">código do envio: {codigoEnvio}</p>
        )}
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href={linkWhatsApp("Olá! Acabei de responder o diagnóstico no site da Nexa MP.")}
            target="_blank"
            rel="noopener noreferrer"
            className="cta-press group inline-flex items-center gap-2 rounded-full bg-brand-orange px-6 py-3.5 text-sm font-bold text-white outline-none transition-all hover:-translate-y-0.5 hover:bg-brand-orange-dark focus-visible:ring-2 focus-visible:ring-white"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" /> Falar pelo WhatsApp
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only">(abre em uma nova aba)</span>
          </a>
          <a
            href="/"
            className="cta-press inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3.5 text-sm font-semibold text-white/80 outline-none transition-all hover:border-white/40 hover:text-white focus-visible:ring-2 focus-visible:ring-brand-orange"
          >
            Voltar ao site
          </a>
        </div>
      </div>
    );
  }

  const ehUltima = etapa === ULTIMA;
  const visiveis = atual.perguntas.filter((p) => !p.oculta && perguntaVisivel(p, brutas));
  // Etapa de uma única pergunta de escolha: o título da etapa já é a pergunta.
  const perguntaSozinha = visiveis.length === 1 && (visiveis[0].tipo === "escolha_unica" || visiveis[0].tipo === "escolha_multipla");
  // Só a escolha única avança sozinha; a múltipla (pode marcar várias) usa o botão "Continuar".
  const avancaSozinha = perguntaSozinha && visiveis[0].tipo === "escolha_unica";

  return (
    <form
      onSubmit={avancar}
      noValidate
      aria-label={FORMULARIO_PUBLICO.titulo}
      className="relative flex flex-col overflow-hidden rounded-3xl border border-brand-orange/30 bg-[#0c0c0c] shadow-[0_0_80px_rgba(255,106,0,.14),0_30px_100px_rgba(0,0,0,.5)]"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-orange to-transparent" aria-hidden="true" />

      {/* progresso */}
      <div className="px-5 pt-5 md:px-7">
        <p className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[.2em]">
          <span className="font-bold text-brand-orange">
            Passo {etapa + 1} de {ETAPAS.length}
          </span>
          <span className="text-white/45">cerca de 1 minuto</span>
        </p>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-orange to-brand-orange-glow transition-[width] duration-500"
            style={{ width: `${((etapa + 1) / ETAPAS.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="flex-1 px-5 pb-2 pt-6 md:px-7 md:pt-7">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={etapa} {...movimento}>
            <h2 ref={tituloRef} tabIndex={-1} className="nexa-display text-2xl font-black leading-[1.05] text-white outline-none md:text-[1.75rem]">
              {atual.titulo}
            </h2>
            <p className="mt-2 text-sm leading-6 text-white/50">{atual.apoio}</p>

            <div className="mt-6 space-y-5">
              {visiveis.map((p) => (
                <CampoPergunta
                  key={p.codigo}
                  pergunta={p}
                  brutas={brutas}
                  erro={erros[p.codigo]}
                  semRotulo={perguntaSozinha}
                  onValor={definirValor}
                  onOutro={definirOutro}
                  aoToque={avancaSozinha ? avancarPorToque : undefined}
                />
              ))}
              {erros.canal_preferido && (
                <p role="alert" className="text-xs font-medium text-brand-orange">
                  {erros.canal_preferido}
                </p>
              )}
            </div>

            {ehUltima && (
              <>
                <label className="mt-6 flex cursor-pointer items-start gap-3 text-xs leading-5 text-white/60">
                  <input
                    type="checkbox"
                    checked={aceite}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => {
                      setAceite(e.target.checked);
                      if (e.target.checked) setErroAceite(false);
                    }}
                    aria-required="true"
                    aria-invalid={erroAceite}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-brand-orange ${
                      aceite ? "border-brand-orange bg-brand-orange text-white" : erroAceite ? "border-brand-orange text-transparent" : "border-white/25 text-transparent"
                    }`}
                  >
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                  <span>
                    Concordo com a{" "}
                    <a href="/politica-de-privacidade" target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-orange underline-offset-4 hover:underline">
                      Política de Privacidade
                    </a>{" "}
                    e os{" "}
                    <a href="/termos" target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-orange underline-offset-4 hover:underline">
                      Termos de Uso
                    </a>{" "}
                    e que a Nexa MP use estes dados para responder ao meu contato. <span className="text-brand-orange">*</span>
                    <span className="sr-only">(as páginas abrem em uma nova aba)</span>
                  </span>
                </label>
                {erroAceite && (
                  <p role="alert" className="mt-2 text-xs font-medium text-brand-orange">
                    Para enviar, marque que concorda com a Política de Privacidade e os Termos de Uso.
                  </p>
                )}

                {/* Campo-isca: pessoas não veem nem preenchem; robôs sim. */}
                <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
                  <label>
                    Não preencha este campo
                    <input type="text" name="website" tabIndex={-1} autoComplete="off" value={isca} onChange={(e: ChangeEvent<HTMLInputElement>) => setIsca(e.target.value)} />
                  </label>
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* navegação */}
      <div className="px-5 pb-5 pt-3 md:px-7 md:pb-6">
        <p className="min-h-[1rem] text-xs font-medium text-brand-orange" role="alert">
          {estado === "limite" && "Foram muitas tentativas em pouco tempo. Aguarde alguns minutos e tente de novo."}
          {estado === "falhou" && (
            <>
              Não conseguimos enviar agora. Tente de novo em instantes ou fale pelo{" "}
              <a href={linkWhatsApp("Olá! Tentei enviar o diagnóstico pelo site, mas não consegui.")} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                WhatsApp
              </a>{" "}
              ou pelo e-mail{" "}
              <a href={linkEmail()} className="underline underline-offset-4">
                {CONTATO.email}
              </a>
              .
            </>
          )}
        </p>
        <button
          type="submit"
          disabled={estado === "enviando"}
          className={`cta-press group mt-1 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-base font-bold outline-none transition-all focus-visible:ring-2 focus-visible:ring-white disabled:opacity-60 ${
            ehUltima
              ? "bg-brand-orange text-white shadow-[0_10px_40px_rgba(255,106,0,.35)] hover:-translate-y-0.5 hover:bg-brand-orange-dark"
              : "border border-white/15 bg-white/[.04] text-white/80 hover:border-white/35 hover:text-white"
          }`}
        >
          {estado === "enviando" ? "Enviando..." : ehUltima ? "Quero meu diagnóstico" : "Continuar"}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </button>
        <div className="mt-3 flex items-center justify-between gap-3 text-[11px] text-white/40">
          {etapa > 0 ? (
            <button
              type="button"
              onClick={() => irPara(etapa - 1)}
              className="inline-flex items-center gap-1.5 rounded-full py-1 pr-2 text-xs font-semibold text-white/60 outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-brand-orange"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Voltar
            </button>
          ) : (
            <span />
          )}
          <span className="inline-flex items-center gap-1.5">
            <Lock className="h-3 w-3" aria-hidden="true" /> Sem compromisso e sem cobrança
          </span>
        </div>
      </div>
    </form>
  );
}
