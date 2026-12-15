'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Link2,
  Lock,
  RotateCcw,
} from 'lucide-react';
import { QuizTemplate } from '@/types/quiz';
import { ResolvedOfferMatch } from '@/lib/offerRouter';
import { darkenHex, getContrastTextColor, hexToRgba } from '@/lib/colorUtils';

interface MoneyPageProps {
  template: QuizTemplate;
  match: ResolvedOfferMatch;
  isDarkSurface: boolean;
  onOfferClick: () => void;
  onRestart: () => void;
}

const BURST_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

export function MoneyPage({
  template,
  match,
  isDarkSurface,
  onOfferClick,
  onRestart,
}: MoneyPageProps) {
  const [phase, setPhase] = useState<'analyzing' | 'revealed'>('analyzing');
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [clickedOffer, setClickedOffer] = useState(false);

  const isPt = template.locale === 'pt-BR';
  const primary = template.theme.primaryColor;
  const contrastText = getContrastTextColor(primary);
  const darkBorder = darkenHex(primary, 0.24);
  const isTactile = template.theme.buttonStyle === 'tactile_3d';
  const isPill =
    template.theme.buttonStyle === 'pill_soft' ||
    template.theme.layoutPreset === 'fintech_card';

  // Brief, satisfying "matching profile" micro-reveal (520ms) unless instant mode
  useEffect(() => {
    if (template.theme.enterAnimation === 'instant') {
      setPhase('revealed');
      return;
    }
    const timer = setTimeout(() => setPhase('revealed'), 520);
    return () => clearTimeout(timer);
  }, [template.theme.enterAnimation]);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(match.trackingUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const handlePrimaryCta = () => {
    setClickedOffer(true);
    onOfferClick();
  };

  const formatPayout = (amount: number, currency: 'BRL' | 'USD') =>
    currency === 'BRL'
      ? `R$ ${amount.toFixed(2).replace('.', ',')}`
      : `$${amount.toFixed(2)}`;

  const greeting = match.userFirstName
    ? isPt
      ? `${match.userFirstName}, sua melhor opção está liberada`
      : `${match.userFirstName}, your top match is unlocked`
    : isPt
    ? 'Sua melhor opção foi encontrada'
    : 'Your personalized match is unlocked';

  if (phase === 'analyzing') {
    return (
      <motion.div
        key="analyzing"
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.97 }}
        transition={{ duration: 0.2 }}
        className="flex-1 flex flex-col items-center justify-center py-12 text-center gap-4"
      >
        <div className="relative h-14 w-14 flex items-center justify-center">
          <motion.span
            className="absolute inset-0 rounded-full border-[3px]"
            style={{
              borderColor: hexToRgba(primary, 0.2),
              borderTopColor: primary,
            }}
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 0.75, ease: 'linear' }}
          />
          <span
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: primary }}
          />
        </div>
        <div className="space-y-1">
          <p
            className={`text-sm font-bold ${
              isDarkSurface ? 'text-white' : 'text-slate-900'
            }`}
          >
            {isPt
              ? 'Cruzando seu perfil com parceiros...'
              : 'Matching your profile with top partners...'}
          </p>
          <p
            className={`text-xs ${
              isDarkSurface ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            {isPt
              ? 'Calculando maior probabilidade de aprovação'
              : 'Checking real-time pre-qualification rules'}
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      key="revealed"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.22 }}
      className="flex flex-col gap-4"
    >
      {/* Celebratory Checkmark Reveal + Personalized Headline */}
      <div className="flex flex-col items-center text-center pt-1 pb-0.5">
        <div className="relative h-14 w-14 flex items-center justify-center mb-3">
          {/* Concentric soft ripple */}
          <motion.span
            initial={{ scale: 0.6, opacity: 0.6 }}
            animate={{ scale: 1.55, opacity: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="absolute inset-0 rounded-full"
            style={{ backgroundColor: hexToRgba(primary, 0.28) }}
          />

          {/* Subtle radial spark particles */}
          {BURST_ANGLES.map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const dist = idx % 2 === 0 ? 34 : 26;
            return (
              <motion.span
                key={deg}
                initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                animate={{
                  x: Math.cos(rad) * dist,
                  y: Math.sin(rad) * dist,
                  scale: [0, 1.15, 0],
                  opacity: [1, 1, 0],
                }}
                transition={{ duration: 0.55, delay: 0.08, ease: 'easeOut' }}
                className="absolute h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: primary }}
              />
            );
          })}

          {/* Core solid badge with SVG draw-in check */}
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 22 }}
            className="relative h-12 w-12 rounded-full flex items-center justify-center"
            style={{
              backgroundColor: primary,
              boxShadow: `0 8px 20px ${hexToRgba(primary, 0.32)}`,
            }}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <motion.path
                d="M5.5 12.5L10 17L18.5 7.5"
                stroke={contrastText}
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.32, delay: 0.14, ease: 'easeOut' }}
              />
            </svg>
          </motion.div>
        </div>

        <motion.h2
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.12 }}
          className={`text-[19px] font-extrabold tracking-tight leading-snug max-w-[320px] ${
            isDarkSurface ? 'text-white' : 'text-slate-900'
          }`}
        >
          {greeting}
        </motion.h2>
      </div>

      {/* Primary Offer Card — Clean, Focused Conversion Hierarchy */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, delay: 0.18, ease: 'easeOut' }}
        className={`rounded-2xl p-5 border ${
          isDarkSurface
            ? 'bg-slate-900/95 border-slate-700/80'
            : 'bg-white border-slate-200/90'
        }`}
        style={{
          boxShadow: isDarkSurface
            ? '0 14px 32px rgba(0,0,0,0.4)'
            : '0 10px 28px rgba(15, 23, 42, 0.06), 0 1px 3px rgba(15, 23, 42, 0.04)',
        }}
      >
        {/* Top Row: Partner Name + Single Clean Approval Pill */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <span
            className="text-[11px] font-bold uppercase tracking-wider truncate"
            style={{ color: primary }}
          >
            {match.offer.partnerName}
          </span>
          <span
            className="shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap"
            style={{
              backgroundColor: hexToRgba(primary, isDarkSurface ? 0.22 : 0.12),
              color: isDarkSurface ? '#FFFFFF' : darkenHex(primary, 0.3),
            }}
          >
            {match.offer.approvalBadge}
          </span>
        </div>

        {/* Offer Headline */}
        <h3
          className={`text-[17px] font-extrabold leading-snug tracking-tight ${
            isDarkSurface ? 'text-white' : 'text-slate-900'
          }`}
        >
          {match.offer.headline}
        </h3>

        {match.offer.subheadline && (
          <p
            className={`text-xs leading-relaxed mt-1.5 ${
              isDarkSurface ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            {match.offer.subheadline}
          </p>
        )}

        {/* Scannable Value Checklist */}
        {match.offer.highlights && match.offer.highlights.length > 0 && (
          <ul className="space-y-2 my-4">
            {match.offer.highlights.map((item, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, delay: 0.26 + i * 0.06 }}
                className={`flex items-center gap-2.5 text-xs font-medium ${
                  isDarkSurface ? 'text-slate-200' : 'text-slate-700'
                }`}
              >
                <span
                  className="h-4.5 w-4.5 rounded-full shrink-0 flex items-center justify-center"
                  style={{ backgroundColor: hexToRgba(primary, 0.14) }}
                >
                  <Check
                    className="w-3 h-3"
                    style={{ color: primary }}
                    strokeWidth={3}
                  />
                </span>
                <span>{item}</span>
              </motion.li>
            ))}
          </ul>
        )}

        {/* Clean, Dominant Primary CTA */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={handlePrimaryCta}
          className={`w-full min-h-[52px] px-5 py-3.5 font-extrabold text-[15px] tracking-tight flex items-center justify-center gap-2 cursor-pointer transition-[transform,opacity] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 ${
            isPill ? 'rounded-full' : 'rounded-xl'
          } ${
            isTactile
              ? 'border-b-4 active:translate-y-[2px] active:border-b-2'
              : ''
          }`}
          style={{
            backgroundColor: primary,
            color: contrastText,
            borderBottomColor: isTactile ? darkBorder : undefined,
            outlineColor: primary,
            boxShadow: isTactile
              ? undefined
              : `0 6px 18px ${hexToRgba(primary, 0.28)}`,
          }}
        >
          <span>
            {clickedOffer
              ? isPt
                ? 'Acesso Liberado • Clique Registrado'
                : 'Offer Unlocked • Click Tracked'
              : match.offer.ctaText}
          </span>
          {clickedOffer ? (
            <Check className="w-4 h-4 shrink-0" strokeWidth={3} />
          ) : (
            <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2.5} />
          )}
        </motion.button>

        {/* Micro-reassurance line right below CTA */}
        <div
          className={`mt-3 flex items-center justify-center gap-1.5 text-[11px] font-medium ${
            isDarkSurface ? 'text-slate-400' : 'text-slate-500'
          }`}
        >
          <Lock className="w-3 h-3 shrink-0 opacity-75" />
          <span>
            {isPt
              ? 'Grátis • Leva menos de 2 min • Não afeta seu score'
              : 'Free • Takes under 2 min • No credit score impact'}
          </span>
        </div>
      </motion.div>

      {/* Zero-CLS Programmatic Ad Slot (Reserved min-height: 90px) */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: 0.34 }}
        className={`min-h-[90px] rounded-xl border border-dashed p-3 flex flex-col justify-between ${
          isDarkSurface
            ? 'bg-slate-900/50 border-slate-700 text-slate-300'
            : 'bg-slate-50/90 border-slate-300 text-slate-600'
        }`}
        aria-label="Simulated Programmatic Ad Slot"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-700 font-semibold">
            AD • {template.adConfig.adSlotLabel}
          </span>
          <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded font-semibold tabular-nums">
            CLS: 0.000
          </span>
        </div>

        <div className="my-1.5 flex items-center justify-between gap-3">
          <div>
            <p
              className={`text-xs font-semibold leading-tight ${
                isDarkSurface ? 'text-slate-100' : 'text-slate-800'
              }`}
            >
              {isPt
                ? 'Compare contas digitais com rendimento automático'
                : 'Compare FDIC-insured high-yield savings accounts'}
            </p>
            <p className="text-[11px] opacity-75 mt-0.5">
              {isPt
                ? 'Slot nativo reservado (zero layout shift)'
                : 'Reserved native programmatic placement'}
            </p>
          </div>
          <span
            className={`shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-md border ${
              isDarkSurface
                ? 'border-slate-600 text-slate-200'
                : 'border-slate-300 bg-white text-slate-700'
            }`}
          >
            {isPt ? 'Ver mais' : 'Compare'}
          </span>
        </div>

        <div className="flex items-center justify-between text-[10px] font-mono opacity-80 tabular-nums pt-1 border-t border-slate-200/60">
          <span>eCPM: ${template.adConfig.simulatedEcpm.toFixed(2)}</span>
          <span>
            CPA: {formatPayout(match.offer.payoutCPA, match.offer.currency)} • Viewability:{' '}
            {template.adConfig.viewabilityRate}%
          </span>
        </div>
      </motion.div>

      {/* Expandable Tracking Inspector (AdOps / Growth Engineering View) */}
      <div
        className={`rounded-xl border overflow-hidden ${
          isDarkSurface
            ? 'bg-slate-900/70 border-slate-700/80'
            : 'bg-slate-50 border-slate-200'
        }`}
      >
        <button
          type="button"
          onClick={() => setInspectorOpen((v) => !v)}
          className={`w-full px-3 py-2.5 flex items-center justify-between text-xs font-semibold cursor-pointer ${
            isDarkSurface ? 'text-slate-200' : 'text-slate-700'
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            <Link2 className="w-3.5 h-3.5" style={{ color: primary }} />
            <span>Tracking Inspector (sub_id &amp; Routing)</span>
          </span>
          {inspectorOpen ? (
            <ChevronUp className="w-4 h-4 opacity-70" />
          ) : (
            <ChevronDown className="w-4 h-4 opacity-70" />
          )}
        </button>

        {inspectorOpen && (
          <div className="px-3 pb-3 pt-1.5 space-y-2 border-t border-slate-200/70">
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
              <span className="opacity-70 truncate">{match.matchedReason}</span>
              <button
                type="button"
                onClick={handleCopyUrl}
                className="shrink-0 whitespace-nowrap inline-flex items-center gap-1 font-sans font-semibold text-xs hover:underline cursor-pointer"
                style={{ color: primary }}
              >
                {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {copied ? 'Copiado' : 'Copiar URL'}
              </button>
            </div>
            <div
              className={`p-2 rounded-lg font-mono text-[11px] break-all leading-relaxed ${
                isDarkSurface
                  ? 'bg-slate-950 text-emerald-300 border border-slate-800'
                  : 'bg-slate-900 text-emerald-300'
              }`}
            >
              {match.trackingUrl}
            </div>
          </div>
        )}
      </div>

      {/* Subtle Restart Action */}
      <button
        type="button"
        onClick={onRestart}
        className={`self-center inline-flex items-center gap-1.5 text-xs font-semibold py-1.5 px-3 rounded-lg cursor-pointer transition-opacity hover:opacity-80 ${
          isDarkSurface ? 'text-slate-300' : 'text-slate-500'
        }`}
      >
        <RotateCcw className="w-3.5 h-3.5" />
        <span>{isPt ? 'Refazer simulação' : 'Restart quiz simulation'}</span>
      </button>
    </motion.div>
  );
}
