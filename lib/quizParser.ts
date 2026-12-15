import {
  BrandId,
  OfferRule,
  QuestionType,
  QuizOption,
  QuizQuestion,
  QuizTemplate,
} from '@/types/quiz';

export interface ParseResult {
  template: QuizTemplate;
  summary: {
    totalQuestions: number;
    byType: Record<QuestionType, number>;
    detectedLocale: 'pt-BR' | 'en-US';
    parseTimeMs: number;
  };
}

export const EXAMPLE_SCRIPTS = {
  dinfacil_fgts: {
    label: 'Exemplo Dinfacil: Empréstimo FGTS',
    brand: 'dinfacil' as BrandId,
    title: 'Simule a Antecipação do seu Saque-Aniversário FGTS em 30s',
    raw: `1. Você já possui saldo disponível no FGTS (contas ativas ou inativas)?
- Sim, tenho saldo disponível agora
- Tenho saldo, mas não sei o valor exato
- Ainda não verifiquei no aplicativo FGTS

2. Qual valor aproximado você gostaria de antecipar hoje?
R$ 500 até R$ 20.000 (passo R$ 500)

3. Para que você pretende usar o valor liberado? (múltipla escolha)
[ ] Quitar dívidas com juros altos
[ ] Reformar a casa ou investir no negócio
[ ] Reserva de emergência
[ ] Compras ou viagens

4. O Saque-Aniversário já está ativado no seu app FGTS?
a) Sim, já está ativo
b) Ainda não ativei (quero passo a passo)

5. Informe seu primeiro nome para gerar a simulação personalizada:
Input: nome`,
  },
  clearcreditpath_auto: {
    label: 'Exemplo ClearCreditPath: Auto Insurance',
    brand: 'clearcreditpath' as BrandId,
    title: 'Compare Lower Auto Insurance Rates in Your State',
    raw: `1. Are you currently insured with an active auto policy?
- Yes, looking for a lower rate
- No, my policy recently lapsed
- Buying a new vehicle soon

2. What is your current monthly auto insurance payment?
$50 to $450 (step $25)

3. Which discounts may apply to your household? (select all)
[ ] Safe Driver (no accidents in 3 yrs)
[ ] Multi-Vehicle Household
[ ] Homeowner Bundle
[ ] Low Annual Mileage

4. How many vehicles do you want to cover?
a) 1 Vehicle
b) 2 Vehicles
c) 3+ Vehicles

5. Enter your 5-digit ZIP Code to compare local carriers:
Input: zipcode`,
  },
};

function slugifyTag(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 28) || 'option';
}

function parseNumber(str: string): number {
  const cleaned = str.replace(/[^\d.,]/g, '');
  // Handle BR format like 20.000 or US format like 20,000
  const normalized = cleaned.replace(/[.,](?=\d{3}(?:\D|$))/g, '');
  return parseInt(normalized, 10) || 0;
}

/**
 * Deterministic + heuristic Paste-to-Quiz parser running 100% client-side (< 15ms, zero external API keys).
 * Recognizes numbered questions or lines ending in '?', bullet/letter/checkbox options,
 * currency ranges (R$ / $) for sliders, and keyword hints (email / nome / cpf / zip) for text inputs.
 */
export function parseRawScriptToQuiz(
  rawText: string,
  preferredBrand?: BrandId,
  customTitle?: string
): ParseResult {
  const startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();

  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const lowerAll = rawText.toLowerCase();
  const isEnglish =
    /\b(what|which|your|how many|zip code|monthly|select all|insured|credit|debt)\b/i.test(
      lowerAll
    ) && !/\b(qual|você|renda|cpf|fgts|cartão|quais)\b/i.test(lowerAll);

  const locale: 'pt-BR' | 'en-US' = isEnglish ? 'en-US' : 'pt-BR';
  const brand: BrandId =
    preferredBrand ?? (locale === 'en-US' ? 'clearcreditpath' : 'dinfacil');

  // Split into question blocks
  const blocks: { header: string; body: string[] }[] = [];
  const questionStartRegex = /^(?:\d+[\.\)\-]\s+|Q\d+[:\.\)]\s+|Pergunta\s+\d+[:\.\-]?\s*)/i;

  for (const line of lines) {
    const isExplicitQuestion = questionStartRegex.test(line);
    const isBullet = /^([\-*•]|\[[\sxX]?\]|[a-fA-F][\)\.]\s+|Input:|R\$|\$)/i.test(line);
    const endsWithQuestionMark = line.endsWith('?') && !isBullet;

    if (isExplicitQuestion || (endsWithQuestionMark && blocks.length === 0) || (endsWithQuestionMark && blocks[blocks.length - 1]?.body.length > 0)) {
      blocks.push({
        header: line.replace(questionStartRegex, '').trim(),
        body: [],
      });
    } else if (blocks.length > 0) {
      blocks[blocks.length - 1].body.push(line);
    } else {
      blocks.push({ header: line, body: [] });
    }
  }

  const questions: QuizQuestion[] = [];
  const byType: Record<QuestionType, number> = {
    single_choice: 0,
    multiple_choice: 0,
    chip_select: 0,
    range_slider: 0,
    text_input: 0,
  };

  blocks.forEach((block, idx) => {
    const qId = `parsed_q_${idx + 1}_${Date.now().toString(36).slice(-3)}`;
    const combinedText = `${block.header} ${block.body.join(' ')}`;
    const lowerBlock = combinedText.toLowerCase();

    // 1. Detect Range Slider (e.g. R$ 500 até R$ 20.000, $50 to $450)
    const rangeMatch = combinedText.match(
      /(R\$|\$)\s*([\d.,]+)\s*(?:a|até|to|-|–)\s*(?:R\$|\$)?\s*([\d.,]+)/i
    );
    if (rangeMatch && block.body.length <= 2) {
      const prefix = rangeMatch[1] === 'R$' ? 'R$ ' : '$';
      const min = parseNumber(rangeMatch[2]) || 100;
      const max = parseNumber(rangeMatch[3]) || min * 10;
      const stepMatch = combinedText.match(/(?:passo|step)\s*(?:R\$|\$)?\s*([\d.,]+)/i);
      const step = stepMatch
        ? parseNumber(stepMatch[1]) || Math.max(10, Math.round((max - min) / 20))
        : Math.max(10, Math.round((max - min) / 20));
      const defaultValue = Math.round((min + (max - min) * 0.35) / step) * step;

      byType.range_slider += 1;
      questions.push({
        id: qId,
        type: 'range_slider',
        title: block.header,
        subtitle:
          locale === 'pt-BR'
            ? 'Arraste para ajustar o valor aproximado.'
            : 'Slide to adjust your estimated value.',
        sliderConfig: {
          min,
          max,
          step,
          defaultValue: Math.min(max, Math.max(min, defaultValue)),
          prefix,
          suffix: '+',
        },
      });
      return;
    }

    // 2. Detect Text Input (email, nome, name, cpf, zip, cep, input:)
    const hasOptions = block.body.some((l) =>
      /^([\-*•]|\[[\sxX]?\]|[a-fA-F][\)\.]\s+)/.test(l)
    );
    const isTextHint =
      !hasOptions &&
      /(input:|e-?mail|nome|first name|cpf|zip\s*code|cep|telefone|phone)/i.test(
        lowerBlock
      );

    if (isTextHint || (!hasOptions && block.body.length === 0)) {
      let validationType: 'text' | 'email' | 'zipcode' = 'text';
      let placeholder = locale === 'pt-BR' ? 'Digite sua resposta...' : 'Type your answer...';

      if (/e-?mail/i.test(lowerBlock)) {
        validationType = 'email';
        placeholder = locale === 'pt-BR' ? 'seu@email.com' : 'you@example.com';
      } else if (/zip|cep/i.test(lowerBlock)) {
        validationType = 'zipcode';
        placeholder = locale === 'pt-BR' ? 'Ex: 01310' : 'e.g. 90210';
      } else if (/nome|first name/i.test(lowerBlock)) {
        placeholder = locale === 'pt-BR' ? 'Ex: Lucas' : 'e.g. Alex';
      }

      byType.text_input += 1;
      questions.push({
        id: qId,
        type: 'text_input',
        title: block.header,
        subtitle:
          locale === 'pt-BR'
            ? 'Seus dados são protegidos e usados apenas para personalização.'
            : 'Used only to personalize your matched offers.',
        inputConfig: {
          placeholder,
          validationType,
        },
      });
      return;
    }

    // 3. Parse Options (single_choice, multiple_choice, or chip_select)
    const rawOptions = block.body
      .filter((l) => !/^input:/i.test(l))
      .map((l) =>
        l
          .replace(/^([\-*•]\s*|\[[\sxX]?\]\s*|[a-fA-F][\)\.]\s*)/, '')
          .trim()
      )
      .filter(Boolean);

    const hasCheckboxes = block.body.some((l) => /^\[[\sxX]?\]/.test(l));
    const mentionsMultiple =
      /(múltipla|multipla|select all|selecione todos|mais de um|quais)/i.test(
        lowerBlock
      );

    const options: QuizOption[] = rawOptions.map((label, optIdx) => ({
      id: `${qId}_opt_${optIdx + 1}`,
      label,
      tag: slugifyTag(label),
    }));

    const isShortChips =
      options.length >= 4 && options.every((o) => o.label.length <= 28);

    let type: QuestionType = 'single_choice';
    if (hasCheckboxes || mentionsMultiple) {
      type = isShortChips ? 'chip_select' : 'multiple_choice';
    }

    byType[type] += 1;
    questions.push({
      id: qId,
      type,
      title: block.header.replace(/\((múltipla escolha|select all)\)/i, '').trim(),
      subtitle:
        type === 'multiple_choice' || type === 'chip_select'
          ? locale === 'pt-BR'
            ? 'Selecione uma ou mais opções.'
            : 'Select all that apply.'
          : undefined,
      autoAdvance: type === 'single_choice' && idx === 0,
      options,
    });
  });

  // Fallback if text had no parseable blocks
  if (questions.length === 0) {
    byType.single_choice = 1;
    questions.push({
      id: `parsed_fallback_1`,
      type: 'single_choice',
      title:
        locale === 'pt-BR'
          ? 'Qual é o seu objetivo principal hoje?'
          : 'What is your main goal today?',
      autoAdvance: true,
      options: [
        { id: 'fb_1', label: locale === 'pt-BR' ? 'Economizar agora' : 'Save money now', tag: 'save' },
        { id: 'fb_2', label: locale === 'pt-BR' ? 'Comparar opções' : 'Compare options', tag: 'compare' },
      ],
    });
  }

  const offers: OfferRule[] =
    brand === 'dinfacil'
      ? [
          {
            id: `offer_custom_df_${Date.now().toString(36)}`,
            conditionTag: 'default',
            partnerName: 'Parceiro Dinfacil Recomendado',
            headline: 'Oferta Pré-Aprovada Compatível com o seu Perfil',
            subheadline: 'Condições personalizadas com contratação 100% digital e resposta em minutos.',
            ctaText: 'Ver Minha Oferta',
            payoutCPA: 68,
            currency: 'BRL',
            approvalBadge: 'Match 96%',
            baseAffiliateUrl: 'https://track.dinfacil.com.br/click?offer_id=612',
            highlights: [
              'Análise simplificada em menos de 2 minutos',
              'Taxas transparentes sem custo oculto',
              'Liberação digital direta na conta',
            ],
          },
        ]
      : [
          {
            id: `offer_custom_ccp_${Date.now().toString(36)}`,
            conditionTag: 'default',
            partnerName: 'ClearCreditPath Top Match',
            headline: 'Your Personalized Rate & Partner Match Is Ready',
            subheadline: 'Compare pre-qualified offers with zero impact to your credit score.',
            ctaText: 'View My Personalized Match',
            payoutCPA: 82,
            currency: 'USD',
            approvalBadge: 'Top Rated Partner',
            baseAffiliateUrl: 'https://go.clearcreditpath.com/aff_c?offer_id=942',
            highlights: [
              'Soft-pull eligibility check',
              'Licensed nationwide partners',
              'Instant online comparison',
            ],
          },
        ];

  const id = `custom-${brand}-${Date.now().toString(36)}`;
  const inferredName =
    customTitle?.trim() ||
    (brand === 'dinfacil' ? 'Dinfacil — Novo Funil' : 'ClearCreditPath — New Funnel');

  const template: QuizTemplate = {
    id,
    name: inferredName.length > 26 ? `${inferredName.slice(0, 26)}…` : inferredName,
    title: inferredName,
    locale,
    variantName: 'Variante A (Controle)',
    theme:
      brand === 'dinfacil'
        ? {
            brand: 'dinfacil',
            layoutPreset: 'gamified_tactile',
            background: 'solid_clean',
            buttonStyle: 'tactile_3d',
            primaryColor: '#10B981',
            enterAnimation: 'stagger_cascade',
            selectAnimation: 'pulse_check',
          }
        : {
            brand: 'clearcreditpath',
            layoutPreset: 'fintech_card',
            background: 'colored_frame',
            buttonStyle: 'flat_bordered',
            primaryColor: '#1E3A8A',
            enterAnimation: 'slide_horizontal',
            selectAnimation: 'dim_siblings',
          },
    questions,
    offers,
    adConfig:
      brand === 'dinfacil'
        ? {
            simulatedEcpm: 4.5,
            viewabilityRate: 91.8,
            adSlotLabel: 'AdSense / AdX Native Slot',
            currency: 'USD',
          }
        : {
            simulatedEcpm: 16.4,
            viewabilityRate: 93.5,
            adSlotLabel: 'Prebid Programmatic Banner',
            currency: 'USD',
          },
  };

  const endTime = typeof performance !== 'undefined' ? performance.now() : Date.now();

  return {
    template,
    summary: {
      totalQuestions: questions.length,
      byType,
      detectedLocale: locale,
      parseTimeMs: Math.max(1, Math.round((endTime - startTime) * 10) / 10),
    },
  };
}
