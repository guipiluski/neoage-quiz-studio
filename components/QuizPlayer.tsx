'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { AnswerValue, QuizQuestion, QuizTemplate } from '@/types/quiz';
import { useStudio } from '@/context/StudioContext';
import { BrandLogo } from '@/components/BrandLogo';
import { MoneyPage } from '@/components/MoneyPage';
import { resolveMatchedOffer } from '@/lib/offerRouter';
import { darkenHex, getContrastTextColor, hexToRgba } from '@/lib/colorUtils';

interface QuizPlayerProps {
  template: QuizTemplate;
  viewport: 'mobile' | 'desktop';
  forcedStepIndex?: number | null;
  onStepChange?: (stepIndex: number) => void;
}

/**
 * Non-linear psychological progress bar:
 * Starts at 15% on Q1 and accelerates smoothly to 100% on Money Page.
 */
function computePsychologicalProgress(stepIndex: number, totalQuestions: number): number {
  if (totalQuestions <= 0) return 100;
  if (stepIndex >= totalQuestions) return 100;
  const linear = stepIndex / totalQuestions;
  const boosted = 0.15 + 0.85 * Math.pow(linear, 0.78);
  return Math.min(96, Math.round(boosted * 100));
}

export function QuizPlayer({
  template,
  viewport,
  forcedStepIndex = null,
  onStepChange,
}: QuizPlayerProps) {
  const {
    recordSessionStart,
    recordStepAnswer,
    recordCompletion,
    recordOfferClick,
  } = useStudio();

  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [textValue, setTextValue] = useState('');
  const [textError, setTextError] = useState<string | null>(null);
  const [pendingSelectOption, setPendingSelectOption] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState(() =>
    Math.random().toString(16).slice(2, 7)
  );

  const sessionStartedRef = useRef<string | null>(null);
  const completedTrackedRef = useRef(false);
  const autoAdvanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const totalQuestions = template.questions.length;
  const isMoneyPage = stepIndex >= totalQuestions;
  const isLastQuestion = stepIndex === totalQuestions - 1;
  const currentQuestion: QuizQuestion | undefined = template.questions[stepIndex];

  // Reset player state when switching templates
  useEffect(() => {
    if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
    setStepIndex(0);
    setAnswers({});
    setTextValue('');
    setTextError(null);
    setPendingSelectOption(null);
    completedTrackedRef.current = false;
    setSessionId(Math.random().toString(16).slice(2, 7));

    if (sessionStartedRef.current !== template.id) {
      sessionStartedRef.current = template.id;
      recordSessionStart(template.id, template.questions[0]?.id);
    }
  }, [template.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Allow studio question list click to jump preview to a specific step
  useEffect(() => {
    if (
      forcedStepIndex !== null &&
      forcedStepIndex >= 0 &&
      forcedStepIndex < totalQuestions &&
      forcedStepIndex !== stepIndex
    ) {
      setStepIndex(forcedStepIndex);
    }
  }, [forcedStepIndex, totalQuestions]); // eslint-disable-line react-hooks/exhaustive-deps

  // Reset inner scroll position on step or template change
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [stepIndex, template.id]);

  // Sync slider default & text input when changing steps
  useEffect(() => {
    if (!currentQuestion) return;
    if (
      currentQuestion.type === 'range_slider' &&
      currentQuestion.sliderConfig &&
      answers[currentQuestion.id] === undefined
    ) {
      setAnswers((prev) => ({
        ...prev,
        [currentQuestion.id]: currentQuestion.sliderConfig!.defaultValue,
      }));
    }
    if (currentQuestion.type === 'text_input') {
      const existing = answers[currentQuestion.id];
      setTextValue(typeof existing === 'string' ? existing : '');
      setTextError(null);
    }
    onStepChange?.(stepIndex);
  }, [stepIndex, currentQuestion?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Record completion when arriving at Money Page
  useEffect(() => {
    if (isMoneyPage && !completedTrackedRef.current) {
      completedTrackedRef.current = true;
      recordCompletion(template.id, template.adConfig.simulatedEcpm);
    }
  }, [isMoneyPage, template.id, template.adConfig.simulatedEcpm, recordCompletion]);

  const resolvedMatch = useMemo(() => {
    if (!isMoneyPage) return null;
    return resolveMatchedOffer(template, answers, sessionId);
  }, [isMoneyPage, template, answers, sessionId]);

  const { theme } = template;
  const primary = theme.primaryColor;
  const contrastText = getContrastTextColor(primary);
  const darkPrimary = darkenHex(primary, 0.24);
  const isPt = template.locale === 'pt-BR';

  const isDarkBg = theme.background === 'dark_fintech';
  const isFintechCard =
    theme.layoutPreset === 'fintech_card' || theme.background === 'colored_frame';
  const isCalm = theme.layoutPreset === 'calm_minimalist';
  const isGamified = theme.layoutPreset === 'gamified_tactile';

  const isInnerDark = isDarkBg && !isFintechCard;
  const progressPct = computePsychologicalProgress(stepIndex, totalQuestions);

  const goNext = (explicitAnswer?: AnswerValue) => {
    if (!currentQuestion) return;
    const answerToSave =
      explicitAnswer !== undefined ? explicitAnswer : answers[currentQuestion.id];
    const nextIdx = stepIndex + 1;
    const nextQ = template.questions[nextIdx];

    if (answerToSave !== undefined) {
      recordStepAnswer(template.id, currentQuestion, answerToSave, nextQ?.id);
    }
    setPendingSelectOption(null);
    setStepIndex(nextIdx);
  };

  const handleBack = () => {
    if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
    setPendingSelectOption(null);
    setStepIndex((prev) => Math.max(0, prev - 1));
  };

  const handleRestart = () => {
    if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
    setStepIndex(0);
    setAnswers({});
    setTextValue('');
    setTextError(null);
    setPendingSelectOption(null);
    completedTrackedRef.current = false;
    setSessionId(Math.random().toString(16).slice(2, 7));
    recordSessionStart(template.id, template.questions[0]?.id);
  };

  const handleSingleChoice = (label: string) => {
    if (!currentQuestion) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: label }));

    const shouldAutoAdvance =
      currentQuestion.autoAdvance || theme.selectAnimation === 'instant_advance';

    if (shouldAutoAdvance) {
      setPendingSelectOption(label);
      const delay = theme.selectAnimation === 'instant_advance' ? 80 : 320;
      if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = setTimeout(() => {
        goNext(label);
      }, delay);
    }
  };

  const handleMultiToggle = (label: string) => {
    if (!currentQuestion) return;
    setAnswers((prev) => {
      const existing = Array.isArray(prev[currentQuestion.id])
        ? (prev[currentQuestion.id] as string[])
        : [];
      const next = existing.includes(label)
        ? existing.filter((i) => i !== label)
        : [...existing, label];
      return { ...prev, [currentQuestion.id]: next };
    });
  };

  const handleTextSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!currentQuestion) return;
    const trimmed = textValue.trim();
    const valType = currentQuestion.inputConfig?.validationType ?? 'text';

    if (valType === 'zipcode') {
      if (!/^\d{5}$/.test(trimmed)) {
        setTextError(
          isPt
            ? 'Digite exatamente 5 dígitos numéricos.'
            : 'Please enter a valid 5-digit US ZIP Code.'
        );
        return;
      }
    } else if (valType === 'email') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        setTextError(
          isPt ? 'Digite um e-mail válido.' : 'Please enter a valid email address.'
        );
        return;
      }
    }

    setTextError(null);
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: trimmed }));
    goNext(trimmed);
  };

  const handlePrimaryBottomAction = () => {
    if (!currentQuestion) return;
    if (currentQuestion.type === 'text_input') {
      handleTextSubmit();
      return;
    }
    if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
    goNext();
  };

  const outerBgStyle = useMemo<React.CSSProperties>(() => {
    if (theme.background === 'dark_fintech') {
      return {
        background: 'linear-gradient(160deg, #0B1120 0%, #111827 100%)',
      };
    }
    if (
      theme.background === 'colored_frame' ||
      (isFintechCard && theme.background !== 'solid_clean')
    ) {
      return {
        backgroundColor: primary,
      };
    }
    if (theme.background === 'brand_gradient') {
      return {
        background: `radial-gradient(circle at 18% 12%, ${hexToRgba(
          primary,
          0.16
        )}, transparent 55%), radial-gradient(circle at 85% 88%, ${hexToRgba(
          primary,
          0.12
        )}, transparent 50%), #FFFFFF`,
      };
    }
    if (isCalm) {
      return { backgroundColor: '#FAF9F6' };
    }
    return { backgroundColor: '#FFFFFF' };
  }, [theme.background, isFintechCard, isCalm, primary]);

  const stepMotion = useMemo(() => {
    switch (theme.enterAnimation) {
      case 'instant':
        return {
          initial: { opacity: 1, x: 0, scale: 1 },
          animate: { opacity: 1, x: 0, scale: 1 },
          exit: { opacity: 1, x: 0, scale: 1 },
          transition: { duration: 0 },
        };
      case 'scale_fade':
        return {
          initial: { opacity: 0, scale: 0.96 },
          animate: { opacity: 1, scale: 1 },
          exit: { opacity: 0, scale: 0.98 },
          transition: { duration: 0.22, ease: 'easeOut' as const },
        };
      case 'stagger_cascade':
        return {
          initial: { opacity: 0, y: 10 },
          animate: { opacity: 1, y: 0 },
          exit: { opacity: 0, y: -8 },
          transition: { duration: 0.22, ease: 'easeOut' as const },
        };
      case 'slide_horizontal':
      default:
        return {
          initial: { opacity: 0, x: 24 },
          animate: { opacity: 1, x: 0 },
          exit: { opacity: 0, x: -24 },
          transition: { duration: 0.24, ease: 'easeOut' as const },
        };
    }
  }, [theme.enterAnimation]);

  const getOptionClassAndStyle = (isSelected: boolean, isDimmed: boolean) => {
    const base =
      'w-full text-left min-h-[52px] px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer transition-[transform,opacity,background-color,border-color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2';

    const radius =
      theme.buttonStyle === 'pill_soft'
        ? 'rounded-full'
        : isCalm
        ? 'rounded-2xl'
        : 'rounded-xl';

    const dimClass = isDimmed ? 'opacity-45 scale-[0.99]' : 'opacity-100';

    if (theme.buttonStyle === 'tactile_3d') {
      return {
        className: `${base} ${radius} ${dimClass} border-2 border-b-4 active:translate-y-[2px] active:border-b-2`,
        style: isSelected
          ? {
              backgroundColor: hexToRgba(primary, isInnerDark ? 0.22 : 0.1),
              borderColor: primary,
              borderBottomColor: darkPrimary,
              color: isInnerDark ? '#FFFFFF' : '#0F172A',
              outlineColor: primary,
            }
          : {
              backgroundColor: isInnerDark ? '#1E293B' : '#FFFFFF',
              borderColor: isInnerDark ? '#334155' : '#E2E8F0',
              borderBottomColor: isInnerDark ? '#0F172A' : '#CBD5E1',
              color: isInnerDark ? '#F1F5F9' : '#0F172A',
              outlineColor: primary,
            },
      };
    }

    if (theme.buttonStyle === 'glass') {
      return {
        className: `${base} ${radius} ${dimClass} border backdrop-blur-md`,
        style: isSelected
          ? {
              backgroundColor: hexToRgba(primary, 0.2),
              borderColor: primary,
              color: isInnerDark ? '#FFFFFF' : '#0F172A',
              outlineColor: primary,
            }
          : {
              backgroundColor: isInnerDark
                ? 'rgba(255,255,255,0.06)'
                : 'rgba(255,255,255,0.72)',
              borderColor: isInnerDark
                ? 'rgba(255,255,255,0.14)'
                : 'rgba(15,23,42,0.1)',
              color: isInnerDark ? '#F8FAFC' : '#0F172A',
              outlineColor: primary,
            },
      };
    }

    if (theme.buttonStyle === 'pill_soft') {
      return {
        className: `${base} ${radius} ${dimClass} border`,
        style: isSelected
          ? {
              backgroundColor: primary,
              borderColor: primary,
              color: contrastText,
              outlineColor: primary,
            }
          : {
              backgroundColor: isInnerDark ? '#1E293B' : '#F3F4F6',
              borderColor: isInnerDark ? '#334155' : 'transparent',
              color: isInnerDark ? '#F1F5F9' : '#0F172A',
              outlineColor: primary,
            },
      };
    }

    return {
      className: `${base} ${radius} ${dimClass} border`,
      style: isSelected
        ? {
            backgroundColor: hexToRgba(primary, isInnerDark ? 0.2 : 0.08),
            borderColor: primary,
            boxShadow: `inset 0 0 0 1px ${primary}`,
            color: isInnerDark ? '#FFFFFF' : '#0F172A',
            outlineColor: primary,
          }
        : {
            backgroundColor: isInnerDark ? '#1E293B' : '#FFFFFF',
            borderColor: isInnerDark ? '#334155' : '#E2E8F0',
            color: isInnerDark ? '#F1F5F9' : '#0F172A',
            outlineColor: primary,
          },
    };
  };

  const canContinue = useMemo(() => {
    if (!currentQuestion) return false;
    const val = answers[currentQuestion.id];
    if (currentQuestion.type === 'single_choice') {
      return typeof val === 'string' && val.length > 0;
    }
    if (
      currentQuestion.type === 'multiple_choice' ||
      currentQuestion.type === 'chip_select'
    ) {
      return Array.isArray(val) && val.length > 0;
    }
    if (currentQuestion.type === 'range_slider') {
      return typeof val === 'number';
    }
    // text_input (optional text or validated on click)
    return true;
  }, [currentQuestion, answers]);

  const primaryCtaLabel = isLastQuestion
    ? isPt
      ? 'Ver Meu Resultado'
      : 'See My Personalized Match'
    : isPt
    ? 'Continuar'
    : 'Continue';

  const isColoredFrameHeaderInverted =
    (isFintechCard &&
      theme.background !== 'solid_clean' &&
      theme.background !== 'brand_gradient') ||
    isDarkBg;

  const fixedBottomCtaDock = !isMoneyPage && currentQuestion && (
    <div className="shrink-0 pt-3">
      <button
        type="button"
        disabled={!canContinue}
        onClick={handlePrimaryBottomAction}
        className={`w-full min-h-[52px] px-5 py-3.5 font-bold text-[15px] flex items-center justify-center gap-2 transition-[transform,opacity] duration-150 ${
          canContinue
            ? 'cursor-pointer active:scale-[0.98]'
            : 'opacity-40 cursor-not-allowed'
        } ${
          isFintechCard || theme.buttonStyle === 'pill_soft'
            ? 'rounded-full'
            : 'rounded-xl'
        } ${
          theme.buttonStyle === 'tactile_3d'
            ? 'border-b-4 active:translate-y-[2px] active:border-b-2'
            : ''
        }`}
        style={{
          backgroundColor: primary,
          color: contrastText,
          borderBottomColor:
            theme.buttonStyle === 'tactile_3d' ? darkPrimary : undefined,
        }}
      >
        <span>{primaryCtaLabel}</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );

  const quizContent = (
    <div
      className={`w-full h-full flex flex-col ${
        viewport === 'desktop' ? 'max-w-[540px] mx-auto' : ''
      }`}
    >
      {/* ZONE 1 (Fixed Top): Brand & Psychological Progress Bar */}
      <div className="shrink-0 space-y-3.5 pb-3">
        <div className="flex items-center justify-between">
          <BrandLogo
            brand={theme.brand}
            primaryColor={primary}
            inverted={isColoredFrameHeaderInverted && isFintechCard ? true : isInnerDark}
            compact={viewport === 'mobile'}
          />
          <span
            className={`text-xs font-mono font-semibold tabular-nums px-2.5 py-0.5 rounded-full ${
              isColoredFrameHeaderInverted && isFintechCard
                ? 'bg-white/15 text-white'
                : isInnerDark
                ? 'bg-slate-800 text-slate-300'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {isMoneyPage
              ? isPt
                ? 'Resultado'
                : 'Match'
              : `${stepIndex + 1}/${totalQuestions}`}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {stepIndex > 0 && !isMoneyPage ? (
            <button
              type="button"
              onClick={handleBack}
              aria-label={isPt ? 'Voltar' : 'Back'}
              className={`h-8 w-8 shrink-0 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                isColoredFrameHeaderInverted && isFintechCard
                  ? 'bg-white/15 text-white hover:bg-white/25'
                  : isInnerDark
                  ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          ) : (
            <div className="w-0" />
          )}

          <div
            className={`flex-1 rounded-full overflow-hidden ${
              isGamified ? 'h-3' : isCalm ? 'h-1.5' : 'h-2'
            }`}
            style={{
              backgroundColor:
                isColoredFrameHeaderInverted && isFintechCard
                  ? 'rgba(255,255,255,0.22)'
                  : isInnerDark
                  ? '#1E293B'
                  : '#E2E8F0',
            }}
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <motion.div
              className="h-full rounded-full"
              initial={false}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              style={{
                backgroundColor:
                  isColoredFrameHeaderInverted && isFintechCard ? '#FFFFFF' : primary,
              }}
            />
          </div>
        </div>
      </div>

      {/* ZONE 2 & 3: Main Surface Container (Scrollable Body + Pinned Bottom CTA Dock) */}
      <div
        className={`flex-1 min-h-0 flex flex-col ${
          isFintechCard
            ? 'bg-white rounded-3xl p-5 sm:p-6 text-slate-900 my-1'
            : 'pt-2'
        }`}
        style={
          isFintechCard
            ? {
                boxShadow:
                  '0 20px 44px rgba(15, 23, 42, 0.16), 0 4px 12px rgba(15, 23, 42, 0.08)',
              }
            : undefined
        }
      >
        {/* Scrollable Middle Region */}
        <div
          ref={scrollContainerRef}
          className="flex-1 min-h-0 overflow-y-auto studio-scroll pr-0.5 flex flex-col"
        >
          <AnimatePresence mode="wait">
            {isMoneyPage && resolvedMatch ? (
              <MoneyPage
                key="money-page"
                template={template}
                match={resolvedMatch}
                isDarkSurface={isInnerDark}
                onOfferClick={() =>
                  recordOfferClick(template.id, resolvedMatch.offer.payoutCPA)
                }
                onRestart={handleRestart}
              />
            ) : currentQuestion ? (
              <motion.div
                key={currentQuestion.id}
                initial={stepMotion.initial}
                animate={stepMotion.animate}
                exit={stepMotion.exit}
                transition={stepMotion.transition}
                className="flex flex-col gap-5 pb-3"
              >
                {/* Question Heading */}
                <div className="space-y-1.5">
                  <h2
                    className={`font-extrabold tracking-tight leading-snug ${
                      viewport === 'mobile' ? 'text-[20px]' : 'text-[23px]'
                    } ${isInnerDark ? 'text-white' : 'text-slate-900'}`}
                  >
                    {currentQuestion.title}
                  </h2>
                  {currentQuestion.subtitle && (
                    <p
                      className={`text-sm leading-relaxed ${
                        isInnerDark ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {currentQuestion.subtitle}
                    </p>
                  )}
                </div>

                {/* INPUT TYPE 1: single_choice */}
                {currentQuestion.type === 'single_choice' &&
                  currentQuestion.options && (
                    <div className="flex flex-col gap-2.5" role="radiogroup">
                      {currentQuestion.options.map((opt, idx) => {
                        const selectedVal = answers[currentQuestion.id];
                        const isSelected = selectedVal === opt.label;
                        const isDimmed =
                          theme.selectAnimation === 'dim_siblings' &&
                          Boolean(selectedVal) &&
                          !isSelected;
                        const { className, style } = getOptionClassAndStyle(
                          isSelected,
                          isDimmed
                        );

                        return (
                          <motion.button
                            key={opt.id}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            onClick={() => handleSingleChoice(opt.label)}
                            initial={
                              theme.enterAnimation === 'stagger_cascade'
                                ? { opacity: 0, y: 8 }
                                : false
                            }
                            animate={
                              isSelected &&
                              theme.selectAnimation === 'pulse_check' &&
                              pendingSelectOption === opt.label
                                ? { opacity: 1, y: 0, scale: [1, 1.02, 1] }
                                : { opacity: isDimmed ? 0.48 : 1, y: 0, scale: 1 }
                            }
                            transition={{
                              duration: theme.enterAnimation === 'instant' ? 0 : 0.18,
                              delay:
                                theme.enterAnimation === 'stagger_cascade'
                                  ? idx * 0.045
                                  : 0,
                            }}
                            className={className}
                            style={style}
                          >
                            <div className="flex flex-col">
                              <span className="text-[14px] font-semibold leading-snug">
                                {opt.label}
                              </span>
                              {opt.sublabel && (
                                <span className="text-xs opacity-70 mt-0.5 leading-snug">
                                  {opt.sublabel}
                                </span>
                              )}
                            </div>
                            <span
                              className="h-5 w-5 rounded-full shrink-0 flex items-center justify-center border-2 transition-colors"
                              style={{
                                borderColor: isSelected
                                  ? theme.buttonStyle === 'pill_soft'
                                    ? contrastText
                                    : primary
                                  : isInnerDark
                                  ? '#475569'
                                  : '#CBD5E1',
                                backgroundColor: isSelected
                                  ? theme.buttonStyle === 'pill_soft'
                                    ? contrastText
                                    : primary
                                  : 'transparent',
                              }}
                            >
                              {isSelected && (
                                <Check
                                  className="w-3 h-3"
                                  style={{
                                    color:
                                      theme.buttonStyle === 'pill_soft'
                                        ? primary
                                        : contrastText,
                                  }}
                                  strokeWidth={3}
                                />
                              )}
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>
                  )}

                {/* INPUT TYPE 2: multiple_choice */}
                {currentQuestion.type === 'multiple_choice' &&
                  currentQuestion.options && (
                    <div className="flex flex-col gap-2.5" role="group">
                      {currentQuestion.options.map((opt, idx) => {
                        const selectedList = Array.isArray(
                          answers[currentQuestion.id]
                        )
                          ? (answers[currentQuestion.id] as string[])
                          : [];
                        const isSelected = selectedList.includes(opt.label);
                        const { className, style } = getOptionClassAndStyle(
                          isSelected,
                          false
                        );

                        return (
                          <motion.button
                            key={opt.id}
                            type="button"
                            role="checkbox"
                            aria-checked={isSelected}
                            onClick={() => handleMultiToggle(opt.label)}
                            initial={
                              theme.enterAnimation === 'stagger_cascade'
                                ? { opacity: 0, y: 8 }
                                : false
                            }
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              duration: theme.enterAnimation === 'instant' ? 0 : 0.18,
                              delay:
                                theme.enterAnimation === 'stagger_cascade'
                                  ? idx * 0.045
                                  : 0,
                            }}
                            className={className}
                            style={style}
                          >
                            <span className="text-[14px] font-semibold leading-snug">
                              {opt.label}
                            </span>
                            <span
                              className="h-5 w-5 rounded-md shrink-0 flex items-center justify-center border-2 transition-colors"
                              style={{
                                borderColor: isSelected
                                  ? theme.buttonStyle === 'pill_soft'
                                    ? contrastText
                                    : primary
                                  : isInnerDark
                                  ? '#475569'
                                  : '#CBD5E1',
                                backgroundColor: isSelected
                                  ? theme.buttonStyle === 'pill_soft'
                                    ? contrastText
                                    : primary
                                  : 'transparent',
                              }}
                            >
                              {isSelected && (
                                <Check
                                  className="w-3 h-3"
                                  style={{
                                    color:
                                      theme.buttonStyle === 'pill_soft'
                                        ? primary
                                        : contrastText,
                                  }}
                                  strokeWidth={3}
                                />
                              )}
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>
                  )}

                {/* INPUT TYPE 3: chip_select */}
                {currentQuestion.type === 'chip_select' &&
                  currentQuestion.options && (
                    <div className="flex flex-wrap gap-2.5" role="group">
                      {currentQuestion.options.map((opt, idx) => {
                        const selectedList = Array.isArray(
                          answers[currentQuestion.id]
                        )
                          ? (answers[currentQuestion.id] as string[])
                          : [];
                        const isSelected = selectedList.includes(opt.label);
                        const isTactile = theme.buttonStyle === 'tactile_3d';

                        return (
                          <motion.button
                            key={opt.id}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => handleMultiToggle(opt.label)}
                            initial={
                              theme.enterAnimation === 'stagger_cascade'
                                ? { opacity: 0, scale: 0.94 }
                                : false
                            }
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{
                              duration: theme.enterAnimation === 'instant' ? 0 : 0.16,
                              delay:
                                theme.enterAnimation === 'stagger_cascade'
                                  ? idx * 0.04
                                  : 0,
                            }}
                            className={`min-h-[44px] px-3.5 py-2 text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-[transform,background-color,border-color] duration-150 ${
                              theme.buttonStyle === 'pill_soft'
                                ? 'rounded-full'
                                : 'rounded-xl'
                            } ${
                              isTactile
                                ? 'border-2 border-b-4 active:translate-y-[2px] active:border-b-2'
                                : 'border'
                            }`}
                            style={
                              isSelected
                                ? {
                                    backgroundColor: primary,
                                    borderColor: primary,
                                    borderBottomColor: isTactile
                                      ? darkPrimary
                                      : primary,
                                    color: contrastText,
                                  }
                                : {
                                    backgroundColor: isInnerDark
                                      ? '#1E293B'
                                      : '#FFFFFF',
                                    borderColor: isInnerDark ? '#334155' : '#E2E8F0',
                                    borderBottomColor: isTactile
                                      ? isInnerDark
                                        ? '#0F172A'
                                        : '#CBD5E1'
                                      : undefined,
                                    color: isInnerDark ? '#F1F5F9' : '#0F172A',
                                  }
                            }
                          >
                            {isSelected && (
                              <Check className="w-3.5 h-3.5" strokeWidth={3} />
                            )}
                            <span>{opt.label}</span>
                          </motion.button>
                        );
                      })}
                    </div>
                  )}

                {/* INPUT TYPE 4: range_slider */}
                {currentQuestion.type === 'range_slider' &&
                  currentQuestion.sliderConfig && (
                    <div className="py-6 space-y-6">
                      {(() => {
                        const cfg = currentQuestion.sliderConfig;
                        const currentVal =
                          typeof answers[currentQuestion.id] === 'number'
                            ? (answers[currentQuestion.id] as number)
                            : cfg.defaultValue;
                        const pct =
                          ((currentVal - cfg.min) / Math.max(1, cfg.max - cfg.min)) *
                          100;
                        const formatted =
                          template.locale === 'pt-BR'
                            ? currentVal.toLocaleString('pt-BR')
                            : currentVal.toLocaleString('en-US');

                        return (
                          <>
                            <div className="text-center py-2">
                              <div
                                className={`text-4xl font-extrabold tracking-tight tabular-nums ${
                                  isInnerDark ? 'text-white' : 'text-slate-900'
                                }`}
                              >
                                <span
                                  className="text-2xl font-bold mr-0.5"
                                  style={{ color: primary }}
                                >
                                  {cfg.prefix}
                                </span>
                                {formatted}
                                {currentVal >= cfg.max && cfg.suffix
                                  ? cfg.suffix
                                  : ''}
                              </div>
                            </div>

                            <div className="space-y-2.5">
                              <input
                                type="range"
                                min={cfg.min}
                                max={cfg.max}
                                step={cfg.step}
                                value={currentVal}
                                aria-label={currentQuestion.title}
                                onChange={(e) =>
                                  setAnswers((prev) => ({
                                    ...prev,
                                    [currentQuestion.id]: Number(e.target.value),
                                  }))
                                }
                                className="quiz-slider w-full"
                                style={
                                  {
                                    '--slider-accent': primary,
                                    background: `linear-gradient(to right, ${primary} 0%, ${primary} ${pct}%, ${
                                      isInnerDark ? '#334155' : '#E2E8F0'
                                    } ${pct}%, ${
                                      isInnerDark ? '#334155' : '#E2E8F0'
                                    } 100%)`,
                                    borderRadius: '9999px',
                                    height: '10px',
                                  } as React.CSSProperties
                                }
                              />
                              <div
                                className={`flex items-center justify-between text-xs font-mono font-medium tabular-nums ${
                                  isInnerDark ? 'text-slate-400' : 'text-slate-500'
                                }`}
                              >
                                <span>
                                  {cfg.prefix}
                                  {cfg.min.toLocaleString(template.locale)}
                                </span>
                                <span>
                                  {cfg.prefix}
                                  {cfg.max.toLocaleString(template.locale)}
                                  {cfg.suffix ?? ''}
                                </span>
                              </div>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  )}

                {/* INPUT TYPE 5: text_input (Bottom dock handles submit button) */}
                {currentQuestion.type === 'text_input' && (
                  <form onSubmit={handleTextSubmit} className="space-y-2 pt-2">
                    <label
                      htmlFor={`input-${currentQuestion.id}`}
                      className={`block text-xs font-semibold mb-1.5 ${
                        isInnerDark ? 'text-slate-300' : 'text-slate-600'
                      }`}
                    >
                      {currentQuestion.inputConfig?.validationType === 'zipcode'
                        ? isPt
                          ? 'CEP / Código Postal (5 dígitos)'
                          : '5-Digit ZIP Code'
                        : currentQuestion.inputConfig?.validationType === 'email'
                        ? 'E-mail'
                        : isPt
                        ? 'Primeiro nome (opcional)'
                        : 'Your answer'}
                    </label>
                    <input
                      id={`input-${currentQuestion.id}`}
                      type={
                        currentQuestion.inputConfig?.validationType === 'email'
                          ? 'email'
                          : 'text'
                      }
                      inputMode={
                        currentQuestion.inputConfig?.validationType === 'zipcode'
                          ? 'numeric'
                          : 'text'
                      }
                      maxLength={
                        currentQuestion.inputConfig?.validationType === 'zipcode'
                          ? 5
                          : 60
                      }
                      value={textValue}
                      onChange={(e) => {
                        setTextValue(e.target.value);
                        if (textError) setTextError(null);
                      }}
                      placeholder={currentQuestion.inputConfig?.placeholder ?? ''}
                      className={`w-full min-h-[52px] px-4 py-3 text-base rounded-xl border-2 focus:outline-none transition-colors ${
                        isInnerDark
                          ? 'bg-slate-900 border-slate-700 text-white placeholder:text-slate-500'
                          : 'bg-white border-slate-200 text-slate-900 placeholder:text-slate-400'
                      }`}
                      style={{
                        borderColor: textError ? '#EF4444' : undefined,
                      }}
                    />
                    {textError && (
                      <p className="text-xs font-medium text-red-500 mt-1">
                        {textError}
                      </p>
                    )}
                  </form>
                )}
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        {/* ZONE 3 (Fixed Bottom Dock): Primary CTA ALWAYS pinned at the exact same bottom position */}
        {fixedBottomCtaDock}
      </div>

      {/* Subtle compliance / trust footer */}
      <div className="shrink-0 pt-2.5 text-center">
        <p
          className={`text-[11px] ${
            isColoredFrameHeaderInverted && isFintechCard
              ? 'text-white/75'
              : isInnerDark
              ? 'text-slate-500'
              : 'text-slate-400'
          }`}
        >
          {isPt
            ? 'Simulação gratuita • Ambiente criptografado'
            : 'Free match check • 256-bit encrypted'}
        </p>
      </div>
    </div>
  );

  // Mobile Viewport Frame (Fixed 390×780px frame so the bottom CTA never shifts vertically)
  if (viewport === 'mobile') {
    return (
      <div className="flex items-start justify-center w-full py-2">
        <div
          className="w-[390px] max-w-full h-[760px] rounded-[40px] border-[8px] border-slate-900 overflow-hidden flex flex-col relative"
          style={{
            boxShadow:
              '0 24px 60px rgba(15, 23, 42, 0.14), 0 4px 16px rgba(15, 23, 42, 0.08)',
          }}
        >
          {/* Minimal status bar notch */}
          <div
            className="h-7 px-6 flex items-center justify-between text-[11px] font-semibold shrink-0"
            style={{
              ...outerBgStyle,
              color: isColoredFrameHeaderInverted
                ? 'rgba(255,255,255,0.85)'
                : '#334155',
            }}
          >
            <span className="font-mono tabular-nums">9:41</span>
            <div className="w-20 h-4 bg-slate-900 rounded-full" />
            <span className="font-mono text-[10px]">5G</span>
          </div>

          {/* Fixed-height inner phone viewport */}
          <div
            className="flex-1 min-h-0 px-5 py-4 flex flex-col overflow-hidden"
            style={outerBgStyle}
          >
            {quizContent}
          </div>
        </div>
      </div>
    );
  }

  // Desktop Viewport Container (Fixed 680px height so the bottom CTA stays locked at the bottom)
  return (
    <div
      className="w-full h-[680px] rounded-2xl border border-slate-200/90 overflow-hidden px-6 py-7 sm:px-10 sm:py-8 flex flex-col"
      style={outerBgStyle}
    >
      {quizContent}
    </div>
  );
}
