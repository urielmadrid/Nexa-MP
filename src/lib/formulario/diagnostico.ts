import type { Formulario, Pergunta } from "@/src/lib/formulario/tipos";

/**
 * Perguntas do "Diagnóstico de presença digital".
 *
 * DIAGNOSTICO é o CATÁLOGO COMPLETO de perguntas. O CRM lê daqui os rótulos das respostas (inclusive dos envios antigos)
 * e o cadastro manual de leads usa estas perguntas. NÃO apague perguntas daqui.
 *
 * O que a pessoa vê em /formulario é FORMULARIO_PUBLICO, no fim deste arquivo: uma versão curta montada com
 * perguntas do catálogo. É ela que o servidor valida (app/api/formulario/route.ts).
 *
 * Para mudar:
 *   - texto de pergunta ou de opção: troque o "rotulo" (os códigos não mudam, os dados antigos continuam valendo);
 *   - pergunta ou opção nova/removida: suba "versao" em 1 e use um "codigo" novo;
 *   - nunca reaproveite um "codigo" antigo para significar outra coisa.
 */
export const DIAGNOSTICO: Formulario = {
  slug: "diagnostico-digital",
  versao: 3,
  titulo: "Descubra o que está travando o crescimento do seu negócio no digital",
  descricao: "Responda algumas perguntas rápidas. A Nexa MP analisa as suas respostas e mostra por onde começar.",
  etapas: [
    {
      codigo: "sobre_voce",
      rotulo: "Sobre você",
      titulo: "Vamos começar pelo básico",
      apoio: "Só o seu nome é obrigatório aqui. O resto ajuda a entender o seu negócio.",
      perguntas: [
        {
          codigo: "nome",
          tipo: "texto_curto",
          rotulo: "Seu nome",
          placeholder: "Como podemos te chamar?",
          obrigatoria: true,
          maxCaracteres: 80,
          campoLead: "nome",
        },
        {
          codigo: "empresa",
          tipo: "texto_curto",
          rotulo: "Nome da empresa",
          apoio: "Se você ainda não tem empresa, pode deixar em branco.",
          placeholder: "Nome do seu negócio",
          obrigatoria: false,
          maxCaracteres: 80,
          campoLead: "empresa",
        },
        {
          codigo: "setor",
          tipo: "escolha_unica",
          rotulo: "Qual é o seu setor de atuação?",
          obrigatoria: true,
          opcoes: [
            { codigo: "varejo", rotulo: "Varejo" },
            { codigo: "servicos", rotulo: "Serviços" },
            { codigo: "saude", rotulo: "Saúde" },
            { codigo: "educacao", rotulo: "Educação" },
            { codigo: "alimentacao", rotulo: "Alimentação" },
            { codigo: "industria", rotulo: "Indústria" },
            { codigo: "outro", rotulo: "Outro", pedeTexto: true },
          ],
          maxCaracteres: 80,
        },
        {
          codigo: "decisor",
          tipo: "escolha_unica",
          rotulo: "Você é quem toma as decisões sobre marketing e vendas?",
          obrigatoria: true,
          opcoes: [
            { codigo: "sim", rotulo: "Sim" },
            { codigo: "participo", rotulo: "Participo, mas não decido sozinho" },
            { codigo: "nao", rotulo: "Não" },
          ],
        },
      ],
    },
    {
      codigo: "momento_atual",
      rotulo: "Momento atual",
      titulo: "Como está o seu digital hoje?",
      apoio: "Escolha o que mais se parece com a sua situação.",
      perguntas: [
        {
          codigo: "dificuldade_principal",
          tipo: "escolha_unica",
          rotulo: "Qual é a sua maior dificuldade no digital hoje?",
          obrigatoria: true,
          opcoes: [
            { codigo: "sem_tempo_conteudo", rotulo: "Não tenho tempo para produzir conteúdo" },
            { codigo: "nao_sei_o_que_postar", rotulo: "Não sei o que postar" },
            { codigo: "sem_vendas_nas_redes", rotulo: "Não consigo gerar vendas pelas redes" },
            { codigo: "pouco_encontrado_no_google", rotulo: "Quase ninguém me encontra no Google" },
            { codigo: "nao_sei_medir", rotulo: "Não sei medir resultados" },
            { codigo: "outra", rotulo: "Outra", pedeTexto: true },
          ],
          maxCaracteres: 120,
        },
        {
          codigo: "ja_fez_trafego_pago",
          tipo: "escolha_unica",
          rotulo: "Já fez tráfego pago (anúncios no Instagram, Facebook ou Google)?",
          obrigatoria: true,
          opcoes: [
            { codigo: "sim", rotulo: "Sim" },
            { codigo: "nao", rotulo: "Não" },
          ],
        },
        {
          codigo: "presenca_atual",
          tipo: "escolha_multipla",
          rotulo: "Sua empresa tem:",
          apoio: "Pode marcar mais de uma opção.",
          obrigatoria: true,
          opcoes: [
            { codigo: "instagram", rotulo: "Instagram" },
            { codigo: "site", rotulo: "Site" },
            { codigo: "google_meu_negocio", rotulo: "Google Meu Negócio" },
            { codigo: "nenhum", rotulo: "Nenhum", exclusiva: true },
          ],
        },
      ],
    },
    {
      codigo: "objetivos",
      rotulo: "Objetivos",
      titulo: "Para onde você quer ir?",
      apoio: "Não existe resposta certa. É só para a Nexa MP entender o seu momento.",
      perguntas: [
        {
          codigo: "investimento_mensal",
          tipo: "escolha_unica",
          rotulo: "Quanto você pretende investir por mês em crescimento digital?",
          obrigatoria: true,
          opcoes: [
            { codigo: "ate_500", rotulo: "Até R$ 500" },
            { codigo: "de_500_a_1500", rotulo: "R$ 500 a R$ 1.500" },
            { codigo: "de_1500_a_3000", rotulo: "R$ 1.500 a R$ 3.000" },
            { codigo: "acima_3000", rotulo: "Acima de R$ 3.000" },
            { codigo: "ainda_nao_sei", rotulo: "Ainda não sei" },
          ],
        },
        {
          codigo: "meta_faturamento_trafego",
          tipo: "escolha_unica",
          rotulo: "Qual é a sua meta de faturamento mensal com tráfego pago?",
          obrigatoria: true,
          opcoes: [
            { codigo: "ate_5000", rotulo: "Até R$ 5.000" },
            { codigo: "de_5000_a_20000", rotulo: "R$ 5.000 a R$ 20.000" },
            { codigo: "de_20000_a_50000", rotulo: "R$ 20.000 a R$ 50.000" },
            { codigo: "acima_50000", rotulo: "Acima de R$ 50.000" },
            { codigo: "ainda_nao_sei", rotulo: "Ainda não sei" },
          ],
        },
        {
          codigo: "objetivo_6_meses",
          tipo: "texto_longo",
          rotulo: "Qual é o seu objetivo de crescimento no digital nos próximos 6 meses?",
          placeholder: "Ex.: receber mais pedidos pelo WhatsApp, aparecer melhor no Google...",
          obrigatoria: false,
          maxCaracteres: 600,
        },
        {
          codigo: "maior_trava",
          tipo: "texto_longo",
          rotulo: "Em poucas palavras, o que mais trava o seu crescimento no digital hoje?",
          placeholder: "Conte do seu jeito.",
          obrigatoria: false,
          maxCaracteres: 600,
        },
      ],
    },
    {
      codigo: "contato",
      rotulo: "Contato",
      titulo: "Como a Nexa MP pode te responder?",
      apoio: "Usamos o seu contato apenas para responder a este diagnóstico.",
      perguntas: [
        {
          codigo: "canal_preferido",
          tipo: "escolha_unica",
          rotulo: "Como prefere ser contatado?",
          obrigatoria: true,
          opcoes: [
            { codigo: "whatsapp", rotulo: "WhatsApp" },
            { codigo: "email", rotulo: "E-mail" },
            { codigo: "ambos", rotulo: "Os dois" },
          ],
          campoLead: "canal_preferido",
        },
        {
          codigo: "whatsapp",
          tipo: "texto_curto",
          rotulo: "Seu WhatsApp (com DDD)",
          placeholder: "Ex.: (53) 99999-9999",
          obrigatoria: true,
          visivelQuando: { pergunta: "canal_preferido", em: ["whatsapp", "ambos"] },
          maxCaracteres: 25,
          campoLead: "whatsapp",
        },
        {
          codigo: "email",
          tipo: "texto_curto",
          rotulo: "Seu e-mail",
          placeholder: "seu@email.com",
          obrigatoria: true,
          visivelQuando: { pergunta: "canal_preferido", em: ["email", "ambos"] },
          maxCaracteres: 120,
          campoLead: "email",
        },
      ],
    },
  ],
};

/** Todas as perguntas do catálogo, na ordem em que foram definidas. */
export const PERGUNTAS_DIAGNOSTICO = DIAGNOSTICO.etapas.flatMap((etapa) => etapa.perguntas);

function daCatalogo(codigo: string): Pergunta {
  const pergunta = PERGUNTAS_DIAGNOSTICO.find((p) => p.codigo === codigo);
  if (!pergunta) throw new Error(`A pergunta "${codigo}" não existe no catálogo (src/lib/formulario/diagnostico.ts).`);
  return pergunta;
}

/**
 * Formulário CURTO que aparece em /formulario: 4 passos. Três perguntas de um toque e depois o contato.
 *   1) segmento da empresa   2) meta de faturamento mensal com tráfego pago   3) tem Instagram / página de vendas
 *   4) nome completo, WhatsApp e e-mail
 * Reaproveita os códigos do catálogo, então os envios continuam compatíveis com o CRM.
 * As perguntas que não aparecem aqui (decisor, dificuldade, investimento...) continuam no catálogo e no cadastro manual do CRM.
 */
export const FORMULARIO_PUBLICO: Formulario = {
  slug: DIAGNOSTICO.slug,
  versao: DIAGNOSTICO.versao,
  titulo: "Diagnóstico rápido de presença digital",
  descricao: "São só 4 passos rápidos. A Nexa MP analisa as suas respostas e mostra por onde começar.",
  etapas: [
    {
      codigo: "segmento",
      rotulo: "Segmento",
      titulo: "Qual é o segmento da sua empresa?",
      apoio: "Toque na opção mais próxima.",
      perguntas: [
        {
          ...daCatalogo("setor"),
          rotulo: "Qual é o segmento da sua empresa?",
          placeholder: "Ex.: Contabilidade, Beleza, Tecnologia",
        },
      ],
    },
    {
      codigo: "meta",
      rotulo: "Meta",
      titulo: "Qual é a sua meta de faturamento mensal com tráfego pago?",
      apoio: "Escolha a faixa que você quer alcançar com anúncios.",
      perguntas: [daCatalogo("meta_faturamento_trafego")],
    },
    {
      codigo: "presenca",
      rotulo: "Presença",
      titulo: "Você já tem Instagram e página de vendas?",
      apoio: "Pode marcar mais de uma opção.",
      perguntas: [
        {
          ...daCatalogo("presenca_atual"),
          rotulo: "Sua empresa já tem:",
          opcoes: [
            { codigo: "instagram", rotulo: "Instagram" },
            { codigo: "site", rotulo: "Página de vendas ou site" },
            { codigo: "nenhum", rotulo: "Nenhum dos dois", exclusiva: true },
          ],
        },
      ],
    },
    {
      codigo: "contato",
      rotulo: "Contato",
      titulo: "Quase lá! Como falamos com você?",
      apoio: "Usamos os seus dados apenas para a Nexa MP responder a este diagnóstico.",
      perguntas: [
        { ...daCatalogo("nome"), rotulo: "Nome completo", placeholder: "Seu nome completo" },
        // Pede WhatsApp e e-mail: o canal fica fixo em "ambos" (a tela já começa assim).
        { ...daCatalogo("canal_preferido"), oculta: true },
        { ...daCatalogo("whatsapp"), rotulo: "WhatsApp", placeholder: "(53) 99999-9999" },
        { ...daCatalogo("email"), rotulo: "E-mail", placeholder: "seu@email.com" },
      ],
    },
  ],
};
