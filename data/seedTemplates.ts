import { QuizTemplate, TemplateMetrics } from '@/types/quiz';

export const CURATED_SWATCHES = [
  { name: 'Emerald', hex: '#10B981' },
  { name: 'Revolut Terracotta', hex: '#D97843' },
  { name: 'Fintech Navy', hex: '#1E3A8A' },
  { name: 'Electric Violet', hex: '#6366F1' },
  { name: 'Obsidian', hex: '#0F172A' },
] as const;

export const SEED_TEMPLATES: QuizTemplate[] = [
  {
    id: 'dinfacil-br-v1',
    name: 'Dinfacil (BR)',
    title: 'Descubra o Cartão de Crédito Ideal para o seu Perfil em 30s',
    locale: 'pt-BR',
    variantName: 'Variante A (Controle)',
    theme: {
      brand: 'dinfacil',
      layoutPreset: 'gamified_tactile',
      background: 'solid_clean',
      buttonStyle: 'tactile_3d',
      primaryColor: '#10B981',
      enterAnimation: 'stagger_cascade',
      selectAnimation: 'pulse_check',
    },
    questions: [
      {
        id: 'df_q1',
        type: 'single_choice',
        title: 'Qual é o seu principal objetivo hoje?',
        subtitle: 'Personalizamos as ofertas com maior chance de aprovação para você.',
        autoAdvance: true,
        options: [
          {
            id: 'df_q1_o1',
            label: 'Aprovação rápida (mesmo negativado)',
            sublabel: 'Cartões com análise facilitada ou limite garantido',
            tag: 'aprovacao_rapida',
          },
          {
            id: 'df_q1_o2',
            label: 'Limite alto desde o início',
            sublabel: 'Opções Gold e Platinum com revisão de limite rápida',
            tag: 'limite_alto',
          },
          {
            id: 'df_q1_o3',
            label: 'Cashback ou milhas sem anuidade',
            sublabel: 'Retorno em compras do dia a dia com taxa zero',
            tag: 'cashback_milhas',
          },
          {
            id: 'df_q1_o4',
            label: 'Construir score de crédito',
            sublabel: 'Histórico positivo junto aos birôs de crédito',
            tag: 'construir_score',
          },
        ],
      },
      {
        id: 'df_q2',
        type: 'range_slider',
        title: 'Qual é a sua renda mensal aproximada?',
        subtitle: 'Inclua salário, trabalho autônomo ou benefícios regulares.',
        sliderConfig: {
          min: 1000,
          max: 15000,
          step: 500,
          defaultValue: 3500,
          prefix: 'R$ ',
          suffix: '+',
        },
      },
      {
        id: 'df_q3',
        type: 'chip_select',
        title: 'Quais benefícios você faz questão de ter?',
        subtitle: 'Selecione um ou mais benefícios prioritários.',
        options: [
          { id: 'df_q3_o1', label: 'Anuidade Grátis', tag: 'sem_anuidade' },
          { id: 'df_q3_o2', label: 'Cartão Virtual na Hora', tag: 'virtual_imediato' },
          { id: 'df_q3_o3', label: 'Aprovação via Pix/Open Finance', tag: 'open_finance' },
          { id: 'df_q3_o4', label: 'Programa de Pontos', tag: 'pontos' },
          { id: 'df_q3_o5', label: 'Sem Consulta ao SPC/Serasa', tag: 'sem_consulta' },
        ],
      },
      {
        id: 'df_q4',
        type: 'single_choice',
        title: 'Como está a situação do seu CPF hoje?',
        subtitle: 'Essa resposta não gera consulta externa nem reduz seu score.',
        autoAdvance: false,
        options: [
          {
            id: 'df_q4_o1',
            label: 'Nome limpo, score alto',
            sublabel: 'Acima de 700 pontos no Serasa/SPC',
            tag: 'score_alto',
          },
          {
            id: 'df_q4_o2',
            label: 'Nome limpo, score baixo/médio',
            sublabel: 'Entre 350 e 699 pontos',
            tag: 'score_baixo',
          },
          {
            id: 'df_q4_o3',
            label: 'Tenho pendências no CPF',
            sublabel: 'Busco opções com aprovação facilitada',
            tag: 'pendencias_cpf',
          },
        ],
      },
      {
        id: 'df_q5',
        type: 'text_input',
        title: 'Para qual primeiro nome devemos emitir sua pré-análise?',
        subtitle: 'Opcional — usado apenas para personalizar seu resultado.',
        inputConfig: {
          placeholder: 'Ex: Lucas',
          validationType: 'text',
        },
      },
    ],
    offers: [
      {
        id: 'offer_df_garantido',
        conditionTag: 'pendencias_cpf|aprovacao_rapida',
        partnerName: 'Cartão Garantido • Conta Digital',
        headline: 'Cartão com Limite Garantido e Aprovação Imediata',
        subheadline: 'Sem consulta tradicional ao SPC/Serasa e cartão virtual liberado em minutos.',
        ctaText: 'Liberar Meu Cartão Garantido',
        payoutCPA: 45,
        currency: 'BRL',
        approvalBadge: '94% de aprovação',
        baseAffiliateUrl: 'https://track.dinfacil.com.br/click?offer_id=402',
        highlights: [
          'Anuidade R$ 0 para sempre',
          'Cartão virtual liberado na hora',
          'Constrói histórico de crédito positivo',
        ],
      },
      {
        id: 'offer_df_platinum',
        conditionTag: 'default',
        partnerName: 'Cartão Platinum • Zero Anuidade',
        headline: 'Cartão Platinum Sem Anuidade — Limite até R$ 8.000',
        subheadline: 'Pré-aprovado para o seu perfil com cashback direto na fatura.',
        ctaText: 'Desbloquear Cartão Platinum',
        payoutCPA: 85,
        currency: 'BRL',
        approvalBadge: 'Pré-aprovado',
        baseAffiliateUrl: 'https://track.dinfacil.com.br/click?offer_id=518',
        highlights: [
          'Anuidade zero sem gasto mínimo',
          '1,2% de cashback em todas as compras',
          'Aprovação acelerada via Open Finance',
        ],
      },
    ],
    adConfig: {
      simulatedEcpm: 4.2,
      viewabilityRate: 92,
      adSlotLabel: 'AdSense / AdX Native Slot',
      currency: 'USD',
    },
  },
  {
    id: 'clearcreditpath-us-v1',
    name: 'ClearCreditPath (US)',
    title: 'Check Your Personalized Debt Relief & Credit Path',
    locale: 'en-US',
    variantName: 'Variante A (Controle)',
    theme: {
      brand: 'clearcreditpath',
      layoutPreset: 'fintech_card',
      background: 'colored_frame',
      buttonStyle: 'flat_bordered',
      primaryColor: '#1E3A8A',
      enterAnimation: 'slide_horizontal',
      selectAnimation: 'dim_siblings',
    },
    questions: [
      {
        id: 'ccp_q1',
        type: 'single_choice',
        title: 'What is your primary financial priority right now?',
        subtitle: 'We match your answers against state-approved financial partners.',
        autoAdvance: false,
        options: [
          {
            id: 'ccp_q1_o1',
            label: 'Lower my monthly debt payments',
            sublabel: 'Reduce total monthly obligations with one structured plan',
            tag: 'lower_payments',
          },
          {
            id: 'ccp_q1_o2',
            label: 'Consolidate high-interest credit cards',
            sublabel: 'Replace 24%+ APR balances with lower-rate options',
            tag: 'consolidate_cards',
          },
          {
            id: 'ccp_q1_o3',
            label: 'Improve my FICO credit score',
            sublabel: 'Build utilization health and credit history',
            tag: 'improve_fico',
          },
          {
            id: 'ccp_q1_o4',
            label: 'Qualify for a personal loan',
            sublabel: 'Compare pre-qualified rates without hard pulls',
            tag: 'personal_loan',
          },
        ],
      },
      {
        id: 'ccp_q2',
        type: 'range_slider',
        title: 'Estimate your total unsecured debt (credit cards, personal loans):',
        subtitle: 'A rough estimate is enough to unlock tailored relief programs.',
        sliderConfig: {
          min: 2500,
          max: 50000,
          step: 2500,
          defaultValue: 15000,
          prefix: '$',
          suffix: '+',
        },
      },
      {
        id: 'ccp_q3',
        type: 'multiple_choice',
        title: 'Which types of accounts are you currently managing?',
        subtitle: 'Select all that apply.',
        options: [
          { id: 'ccp_q3_o1', label: 'Credit Cards', tag: 'credit_cards' },
          { id: 'ccp_q3_o2', label: 'Personal Loans', tag: 'personal_loans' },
          { id: 'ccp_q3_o3', label: 'Medical Bills', tag: 'medical_bills' },
          { id: 'ccp_q3_o4', label: 'Auto / Student Loans', tag: 'auto_student' },
        ],
      },
      {
        id: 'ccp_q4',
        type: 'single_choice',
        title: 'What is your estimated credit score range?',
        subtitle: 'Checking your match uses a soft inquiry only.',
        autoAdvance: true,
        options: [
          { id: 'ccp_q4_o1', label: 'Excellent (720+)', tag: 'fico_excellent' },
          { id: 'ccp_q4_o2', label: 'Good (660–719)', tag: 'fico_good' },
          { id: 'ccp_q4_o3', label: 'Fair (580–659)', tag: 'fico_fair' },
          { id: 'ccp_q4_o4', label: 'Needs Work (Below 580)', tag: 'fico_below_580' },
        ],
      },
      {
        id: 'ccp_q5',
        type: 'text_input',
        title: 'Enter your 5-digit ZIP Code to check state-approved programs:',
        subtitle: 'Availability and partner rates vary by US state.',
        inputConfig: {
          placeholder: 'e.g. 90210',
          validationType: 'zipcode',
        },
      },
    ],
    offers: [
      {
        id: 'offer_ccp_debt_relief',
        conditionTag: 'slider_gte_10000',
        partnerName: 'National Debt Relief Partner',
        headline: 'Cut Eligible Unsecured Debt by up to 40%',
        subheadline: 'No upfront fees. View your personalized monthly savings plan in 2 minutes.',
        ctaText: 'Claim My Free Savings Estimate',
        payoutCPA: 65,
        currency: 'USD',
        approvalBadge: 'Pre-Qualified',
        baseAffiliateUrl: 'https://go.clearcreditpath.com/aff_c?offer_id=881',
        highlights: [
          'A+ BBB Accredited Relief Partner',
          'One lower consolidated monthly deposit',
          'Soft check only — zero credit score impact',
        ],
      },
      {
        id: 'offer_ccp_balance_transfer',
        conditionTag: 'default',
        partnerName: '0% APR Balance Transfer Card',
        headline: '0% Intro APR for 21 Months on Balance Transfers',
        subheadline: 'Pause high-interest credit card charges and pay down your balance faster.',
        ctaText: 'Unlock 0% Intro APR Offer',
        payoutCPA: 110,
        currency: 'USD',
        approvalBadge: '0% APR • 21 Mos',
        baseAffiliateUrl: 'https://go.clearcreditpath.com/aff_c?offer_id=904',
        highlights: [
          '$0 annual fee',
          'Instant soft-pull eligibility check',
          'Up to $15,000 starting credit line',
        ],
      },
    ],
    adConfig: {
      simulatedEcpm: 18.5,
      viewabilityRate: 94.2,
      adSlotLabel: 'Prebid Programmatic Banner',
      currency: 'USD',
    },
  },
];

/**
 * Realistic pre-populated telemetry (~1,240 total sessions across both flagship templates)
 * so the Growth & Monetization Dashboard opens immediately with meaningful funnel data.
 */
export const SEED_METRICS: Record<string, TemplateMetrics> = {
  'dinfacil-br-v1': {
    templateId: 'dinfacil-br-v1',
    sessionsStarted: 740,
    stepViews: {
      df_q1: 740,
      df_q2: 658,
      df_q3: 592,
      df_q4: 541,
      df_q5: 512,
    },
    completions: 496,
    offerClicks: 174,
    adImpressions: 682,
    answerCounts: {
      df_q1: {
        'Aprovação rápida (mesmo negativado)': 288,
        'Limite alto desde o início': 176,
        'Cashback ou milhas sem anuidade': 142,
        'Construir score de crédito': 134,
      },
      df_q2: {
        'Até R$ 2.500': 210,
        'R$ 2.500 – R$ 5.000': 268,
        'R$ 5.000 – R$ 10.000': 124,
        'Acima de R$ 10.000': 56,
      },
      df_q3: {
        'Anuidade Grátis': 412,
        'Cartão Virtual na Hora': 286,
        'Aprovação via Pix/Open Finance': 241,
        'Programa de Pontos': 158,
        'Sem Consulta ao SPC/Serasa': 294,
      },
      df_q4: {
        'Nome limpo, score alto': 142,
        'Nome limpo, score baixo/médio': 214,
        'Tenho pendências no CPF': 185,
      },
    },
    revenueAffiliate: 2148.5, // BRL equivalent blended EPC * clicks
    revenueAds: 162.4, // BRL
  },
  'clearcreditpath-us-v1': {
    templateId: 'clearcreditpath-us-v1',
    sessionsStarted: 500,
    stepViews: {
      ccp_q1: 500,
      ccp_q2: 446,
      ccp_q3: 405,
      ccp_q4: 376,
      ccp_q5: 358,
    },
    completions: 342,
    offerClicks: 118,
    adImpressions: 471,
    answerCounts: {
      ccp_q1: {
        'Lower my monthly debt payments': 192,
        'Consolidate high-interest credit cards': 148,
        'Improve my FICO credit score': 96,
        'Qualify for a personal loan': 64,
      },
      ccp_q2: {
        'Under $10,000': 138,
        '$10,000 – $20,000': 164,
        '$20,000 – $35,000': 96,
        '$35,000+': 48,
      },
      ccp_q3: {
        'Credit Cards': 348,
        'Personal Loans': 182,
        'Medical Bills': 124,
        'Auto / Student Loans': 146,
      },
      ccp_q4: {
        'Excellent (720+)': 52,
        'Good (660–719)': 118,
        'Fair (580–659)': 132,
        'Needs Work (Below 580)': 74,
      },
    },
    revenueAffiliate: 1842.0, // USD
    revenueAds: 114.2, // USD
  },
};
