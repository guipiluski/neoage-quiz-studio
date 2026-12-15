'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AnswerValue,
  QuizQuestion,
  QuizTemplate,
  StudioState,
  TemplateMetrics,
  ThemeConfig,
} from '@/types/quiz';
import { SEED_METRICS, SEED_TEMPLATES } from '@/data/seedTemplates';

const STORAGE_KEY = 'neoage_quiz_studio_v2';

interface StudioContextValue {
  templates: QuizTemplate[];
  activeTemplate: QuizTemplate;
  metricsByTemplate: Record<string, TemplateMetrics>;
  setActiveTemplateId: (id: string) => void;
  updateActiveTheme: (patch: Partial<ThemeConfig>) => void;
  updateActiveTemplate: (updater: (prev: QuizTemplate) => QuizTemplate) => void;
  updateQuestion: (questionId: string, patch: Partial<QuizQuestion>) => void;
  reorderQuestions: (fromIndex: number, toIndex: number) => void;
  addQuestion: () => void;
  deleteQuestion: (questionId: string) => void;
  addParsedTemplate: (template: QuizTemplate) => void;
  saveAsVariantB: () => QuizTemplate;
  resetDemoData: () => void;
  // Real-time telemetry hooks called by QuizPlayer
  recordSessionStart: (templateId: string, firstQuestionId?: string) => void;
  recordStepAnswer: (
    templateId: string,
    question: QuizQuestion,
    answer: AnswerValue,
    nextQuestionId?: string
  ) => void;
  recordCompletion: (templateId: string, adEcpm: number) => void;
  recordOfferClick: (templateId: string, payoutCPA: number) => void;
}

const StudioContext = createContext<StudioContextValue | null>(null);

function createEmptyMetrics(template: QuizTemplate): TemplateMetrics {
  const stepViews: Record<string, number> = {};
  template.questions.forEach((q) => {
    stepViews[q.id] = 0;
  });
  return {
    templateId: template.id,
    sessionsStarted: 0,
    stepViews,
    completions: 0,
    offerClicks: 0,
    adImpressions: 0,
    answerCounts: {},
    revenueAffiliate: 0,
    revenueAds: 0,
  };
}

function getSliderBucket(q: QuizQuestion, val: number): string {
  const prefix = q.sliderConfig?.prefix ?? '';
  if (prefix.includes('R$')) {
    if (val <= 2500) return 'Até R$ 2.500';
    if (val <= 5000) return 'R$ 2.500 – R$ 5.000';
    if (val <= 10000) return 'R$ 5.000 – R$ 10.000';
    return 'Acima de R$ 10.000';
  }
  if (val < 10000) return 'Under $10,000';
  if (val <= 20000) return '$10,000 – $20,000';
  if (val <= 35000) return '$20,000 – $35,000';
  return '$35,000+';
}

function getInitialState(): StudioState {
  return {
    templates: SEED_TEMPLATES,
    activeTemplateId: SEED_TEMPLATES[0].id,
    metricsByTemplate: SEED_METRICS,
    recentSessions: [],
  };
}

export function StudioProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StudioState>(getInitialState);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from localStorage on client mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StudioState;
        if (parsed && Array.isArray(parsed.templates) && parsed.templates.length > 0) {
          setState(parsed);
        }
      }
    } catch {
      // Fallback cleanly to seed data if storage is corrupted or unavailable
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist to localStorage after hydration
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state, hydrated]);

  const activeTemplate = useMemo(
    () =>
      state.templates.find((t) => t.id === state.activeTemplateId) ??
      state.templates[0],
    [state.templates, state.activeTemplateId]
  );

  const setActiveTemplateId = useCallback((id: string) => {
    setState((prev) => ({ ...prev, activeTemplateId: id }));
  }, []);

  const updateActiveTemplate = useCallback(
    (updater: (prev: QuizTemplate) => QuizTemplate) => {
      setState((prev) => ({
        ...prev,
        templates: prev.templates.map((t) =>
          t.id === prev.activeTemplateId ? updater(t) : t
        ),
      }));
    },
    []
  );

  const updateActiveTheme = useCallback(
    (patch: Partial<ThemeConfig>) => {
      updateActiveTemplate((prev) => ({
        ...prev,
        theme: { ...prev.theme, ...patch },
      }));
    },
    [updateActiveTemplate]
  );

  const updateQuestion = useCallback(
    (questionId: string, patch: Partial<QuizQuestion>) => {
      updateActiveTemplate((prev) => ({
        ...prev,
        questions: prev.questions.map((q) =>
          q.id === questionId ? { ...q, ...patch } : q
        ),
      }));
    },
    [updateActiveTemplate]
  );

  const reorderQuestions = useCallback(
    (fromIndex: number, toIndex: number) => {
      updateActiveTemplate((prev) => {
        if (
          toIndex < 0 ||
          toIndex >= prev.questions.length ||
          fromIndex === toIndex
        ) {
          return prev;
        }
        const next = [...prev.questions];
        const [moved] = next.splice(fromIndex, 1);
        next.splice(toIndex, 0, moved);
        return { ...prev, questions: next };
      });
    },
    [updateActiveTemplate]
  );

  const addQuestion = useCallback(() => {
    updateActiveTemplate((prev) => {
      const isPt = prev.locale === 'pt-BR';
      const newId = `q_${Date.now().toString(36)}`;
      const newQ: QuizQuestion = {
        id: newId,
        type: 'single_choice',
        title: isPt ? 'Nova pergunta do funil' : 'New funnel question',
        subtitle: isPt ? 'Personalize as opções abaixo.' : 'Customize the options below.',
        autoAdvance: false,
        options: [
          { id: `${newId}_1`, label: isPt ? 'Opção A' : 'Option A', tag: 'opt_a' },
          { id: `${newId}_2`, label: isPt ? 'Opção B' : 'Option B', tag: 'opt_b' },
        ],
      };
      return { ...prev, questions: [...prev.questions, newQ] };
    });
  }, [updateActiveTemplate]);

  const deleteQuestion = useCallback(
    (questionId: string) => {
      updateActiveTemplate((prev) => {
        if (prev.questions.length <= 1) return prev;
        return {
          ...prev,
          questions: prev.questions.filter((q) => q.id !== questionId),
        };
      });
    },
    [updateActiveTemplate]
  );

  const addParsedTemplate = useCallback((template: QuizTemplate) => {
    setState((prev) => ({
      ...prev,
      templates: [...prev.templates, template],
      activeTemplateId: template.id,
      metricsByTemplate: {
        ...prev.metricsByTemplate,
        [template.id]: createEmptyMetrics(template),
      },
    }));
  }, []);

  const saveAsVariantB = useCallback(() => {
    const base = activeTemplate;
    const newId = `${base.id}-var-b-${Date.now().toString(36).slice(-4)}`;
    const baseCleanName = base.name.replace(/\s*\(Var B\)$/i, '');
    const cloned: QuizTemplate = {
      ...JSON.parse(JSON.stringify(base)),
      id: newId,
      name: `${baseCleanName} (Var B)`,
      variantName: 'Variante B',
      parentTemplateId: base.parentTemplateId ?? base.id,
    };

    // Seed Variant B with realistic slight A/B test telemetry so the comparison table is immediately informative
    const parentMetrics = state.metricsByTemplate[base.id];
    const seededVarBMetrics: TemplateMetrics = parentMetrics
      ? {
          templateId: newId,
          sessionsStarted: Math.max(120, Math.round(parentMetrics.sessionsStarted * 0.42)),
          stepViews: Object.fromEntries(
            Object.entries(parentMetrics.stepViews).map(([k, v], i) => [
              k,
              Math.max(50, Math.round(v * (0.42 + i * 0.014))),
            ])
          ),
          completions: Math.max(85, Math.round(parentMetrics.completions * 0.46)),
          offerClicks: Math.max(32, Math.round(parentMetrics.offerClicks * 0.48)),
          adImpressions: Math.max(115, Math.round(parentMetrics.adImpressions * 0.44)),
          answerCounts: JSON.parse(JSON.stringify(parentMetrics.answerCounts)),
          revenueAffiliate: Number((parentMetrics.revenueAffiliate * 0.49).toFixed(2)),
          revenueAds: Number((parentMetrics.revenueAds * 0.45).toFixed(2)),
        }
      : createEmptyMetrics(cloned);

    setState((prev) => ({
      ...prev,
      templates: [...prev.templates, cloned],
      activeTemplateId: newId,
      metricsByTemplate: {
        ...prev.metricsByTemplate,
        [newId]: seededVarBMetrics,
      },
    }));

    return cloned;
  }, [activeTemplate, state.metricsByTemplate]);

  const resetDemoData = useCallback(() => {
    const fresh = getInitialState();
    setState(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
  }, []);

  const recordSessionStart = useCallback((templateId: string, firstQuestionId?: string) => {
    setState((prev) => {
      const tpl = prev.templates.find((t) => t.id === templateId);
      const current =
        prev.metricsByTemplate[templateId] ??
        (tpl ? createEmptyMetrics(tpl) : undefined);
      if (!current) return prev;

      const nextStepViews = { ...current.stepViews };
      if (firstQuestionId) {
        nextStepViews[firstQuestionId] = (nextStepViews[firstQuestionId] ?? 0) + 1;
      }

      return {
        ...prev,
        metricsByTemplate: {
          ...prev.metricsByTemplate,
          [templateId]: {
            ...current,
            sessionsStarted: current.sessionsStarted + 1,
            stepViews: nextStepViews,
          },
        },
      };
    });
  }, []);

  const recordStepAnswer = useCallback(
    (
      templateId: string,
      question: QuizQuestion,
      answer: AnswerValue,
      nextQuestionId?: string
    ) => {
      setState((prev) => {
        const tpl = prev.templates.find((t) => t.id === templateId);
        const current =
          prev.metricsByTemplate[templateId] ??
          (tpl ? createEmptyMetrics(tpl) : undefined);
        if (!current) return prev;

        const nextStepViews = { ...current.stepViews };
        if (nextQuestionId) {
          nextStepViews[nextQuestionId] = (nextStepViews[nextQuestionId] ?? 0) + 1;
        }

        const nextAnswerCounts = { ...current.answerCounts };
        const qCounts = { ...(nextAnswerCounts[question.id] ?? {}) };

        if (question.type === 'range_slider' && typeof answer === 'number') {
          const bucket = getSliderBucket(question, answer);
          qCounts[bucket] = (qCounts[bucket] ?? 0) + 1;
        } else if (Array.isArray(answer)) {
          answer.forEach((item) => {
            qCounts[item] = (qCounts[item] ?? 0) + 1;
          });
        } else if (typeof answer === 'string' && question.type !== 'text_input') {
          qCounts[answer] = (qCounts[answer] ?? 0) + 1;
        }

        nextAnswerCounts[question.id] = qCounts;

        return {
          ...prev,
          metricsByTemplate: {
            ...prev.metricsByTemplate,
            [templateId]: {
              ...current,
              stepViews: nextStepViews,
              answerCounts: nextAnswerCounts,
            },
          },
        };
      });
    },
    []
  );

  const recordCompletion = useCallback((templateId: string, adEcpm: number) => {
    setState((prev) => {
      const tpl = prev.templates.find((t) => t.id === templateId);
      const current =
        prev.metricsByTemplate[templateId] ??
        (tpl ? createEmptyMetrics(tpl) : undefined);
      if (!current) return prev;

      // One viewable ad impression on Money Page = eCPM / 1000
      const adRevIncrement = Number((adEcpm / 1000).toFixed(4));

      return {
        ...prev,
        metricsByTemplate: {
          ...prev.metricsByTemplate,
          [templateId]: {
            ...current,
            completions: current.completions + 1,
            adImpressions: current.adImpressions + 1,
            revenueAds: Number((current.revenueAds + adRevIncrement).toFixed(4)),
          },
        },
      };
    });
  }, []);

  const recordOfferClick = useCallback((templateId: string, payoutCPA: number) => {
    setState((prev) => {
      const tpl = prev.templates.find((t) => t.id === templateId);
      const current =
        prev.metricsByTemplate[templateId] ??
        (tpl ? createEmptyMetrics(tpl) : undefined);
      if (!current) return prev;

      // Simulated EPC contribution on click (assuming 18% partner conversion rate on qualified click)
      const estimatedEpc = Number((payoutCPA * 0.18).toFixed(2));

      return {
        ...prev,
        metricsByTemplate: {
          ...prev.metricsByTemplate,
          [templateId]: {
            ...current,
            offerClicks: current.offerClicks + 1,
            revenueAffiliate: Number(
              (current.revenueAffiliate + estimatedEpc).toFixed(2)
            ),
          },
        },
      };
    });
  }, []);

  const value = useMemo<StudioContextValue>(
    () => ({
      templates: state.templates,
      activeTemplate,
      metricsByTemplate: state.metricsByTemplate,
      setActiveTemplateId,
      updateActiveTheme,
      updateActiveTemplate,
      updateQuestion,
      reorderQuestions,
      addQuestion,
      deleteQuestion,
      addParsedTemplate,
      saveAsVariantB,
      resetDemoData,
      recordSessionStart,
      recordStepAnswer,
      recordCompletion,
      recordOfferClick,
    }),
    [
      state.templates,
      state.metricsByTemplate,
      activeTemplate,
      setActiveTemplateId,
      updateActiveTheme,
      updateActiveTemplate,
      updateQuestion,
      reorderQuestions,
      addQuestion,
      deleteQuestion,
      addParsedTemplate,
      saveAsVariantB,
      resetDemoData,
      recordSessionStart,
      recordStepAnswer,
      recordCompletion,
      recordOfferClick,
    ]
  );

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>;
}

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) {
    throw new Error('useStudio must be used inside StudioProvider');
  }
  return ctx;
}
