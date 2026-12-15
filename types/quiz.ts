export type BrandId = 'dinfacil' | 'clearcreditpath';
export type LayoutPreset = 'fintech_card' | 'gamified_tactile' | 'calm_minimalist';
export type QuestionType =
  | 'single_choice'
  | 'multiple_choice'
  | 'chip_select'
  | 'range_slider'
  | 'text_input';
export type ButtonStyle = 'flat_bordered' | 'tactile_3d' | 'pill_soft' | 'glass';
export type BackgroundStyle =
  | 'solid_clean'
  | 'brand_gradient'
  | 'colored_frame'
  | 'dark_fintech';
export type EnterAnimation =
  | 'slide_horizontal'
  | 'stagger_cascade'
  | 'scale_fade'
  | 'instant';
export type SelectAnimation =
  | 'pulse_check'
  | 'dim_siblings'
  | 'instant_advance';

export interface QuizOption {
  id: string;
  label: string;
  sublabel?: string;
  tag: string; // Usado para roteamento de oferta e sub_id
}

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  title: string;
  subtitle?: string;
  autoAdvance?: boolean;
  options?: QuizOption[];
  sliderConfig?: {
    min: number;
    max: number;
    step: number;
    defaultValue: number;
    prefix: string;
    suffix?: string;
  };
  inputConfig?: {
    placeholder: string;
    validationType: 'text' | 'email' | 'zipcode';
  };
}

export interface ThemeConfig {
  brand: BrandId;
  layoutPreset: LayoutPreset;
  background: BackgroundStyle;
  buttonStyle: ButtonStyle;
  primaryColor: string;
  enterAnimation: EnterAnimation;
  selectAnimation: SelectAnimation;
}

export interface OfferRule {
  id: string;
  conditionTag: string; // 'default', tag específica, ou expressão como 'slider_gte_10000'
  partnerName: string;
  headline: string;
  subheadline?: string;
  ctaText: string;
  payoutCPA: number;
  currency: 'BRL' | 'USD';
  approvalBadge: string;
  baseAffiliateUrl: string;
  highlights?: string[];
}

export interface QuizTemplate {
  id: string;
  name: string;
  title: string;
  locale: 'pt-BR' | 'en-US';
  variantName: string; // 'Variante A (Controle)' | 'Variante B'
  parentTemplateId?: string;
  theme: ThemeConfig;
  questions: QuizQuestion[];
  offers: OfferRule[];
  adConfig: {
    simulatedEcpm: number;
    viewabilityRate: number;
    adSlotLabel: string;
    currency: 'BRL' | 'USD';
  };
}

export type AnswerValue = string | string[] | number;

export interface SessionTelemetry {
  id: string;
  templateId: string;
  startedAt: number;
  completedAt?: number;
  maxStepReached: number; // 0-indexed
  answers: Record<string, AnswerValue>;
  matchedOfferId?: string;
  offerClicked: boolean;
  adImpressionCount: number;
}

export interface TemplateMetrics {
  templateId: string;
  sessionsStarted: number;
  stepViews: Record<string, number>; // questionId -> views
  completions: number;
  offerClicks: number;
  adImpressions: number;
  answerCounts: Record<string, Record<string, number>>; // questionId -> optionLabel/bucket -> count
  revenueAffiliate: number;
  revenueAds: number;
}

export interface StudioState {
  templates: QuizTemplate[];
  activeTemplateId: string;
  metricsByTemplate: Record<string, TemplateMetrics>;
  recentSessions: SessionTelemetry[];
}
