'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  Sparkles,
  Wand2,
  X,
  Zap,
} from 'lucide-react';
import {
  EXAMPLE_SCRIPTS,
  ParseResult,
  parseRawScriptToQuiz,
} from '@/lib/quizParser';
import { BrandId } from '@/types/quiz';
import { useStudio } from '@/context/StudioContext';

interface PasteToQuizModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (name: string) => void;
}

export function PasteToQuizModal({
  open,
  onClose,
  onCreated,
}: PasteToQuizModalProps) {
  const { addParsedTemplate } = useStudio();

  const [rawText, setRawText] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [preferredBrand, setPreferredBrand] = useState<BrandId | undefined>(
    undefined
  );
  const [parsing, setParsing] = useState(false);
  const [result, setResult] = useState<ParseResult | null>(null);

  const handleLoadExample = (key: keyof typeof EXAMPLE_SCRIPTS) => {
    const ex = EXAMPLE_SCRIPTS[key];
    setRawText(ex.raw);
    setCustomTitle(ex.title);
    setPreferredBrand(ex.brand);
    setResult(null);
  };

  const handleStructure = () => {
    if (!rawText.trim()) return;
    setParsing(true);
    // Run deterministic parser immediately (<15ms), with brief visual feedback
    const parsed = parseRawScriptToQuiz(rawText, preferredBrand, customTitle);
    setTimeout(() => {
      setResult(parsed);
      setParsing(false);
    }, 260);
  };

  const handleApplyToStudio = () => {
    if (!result) return;
    addParsedTemplate(result.template);
    onCreated(result.template.name);
    setRawText('');
    setCustomTitle('');
    setPreferredBrand(undefined);
    setResult(null);
    onClose();
  };

  const handleClose = () => {
    setResult(null);
    setParsing(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="paste-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={handleClose}
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs"
          />

          {/* Dialog Panel */}
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="relative z-10 w-full max-w-2xl bg-white rounded-2xl border border-slate-200 overflow-hidden"
            style={{
              boxShadow:
                '0 24px 64px rgba(15, 23, 42, 0.22), 0 4px 16px rgba(15, 23, 42, 0.1)',
            }}
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
                  <Wand2 className="w-4 h-4" />
                </div>
                <div>
                  <h2
                    id="paste-modal-title"
                    className="text-base font-extrabold text-slate-900 tracking-tight"
                  >
                    Paste-to-Quiz Engine
                  </h2>
                  <p className="text-xs text-slate-500">
                    Parser heurístico local (zero API key • &lt; 15ms)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Fechar modal"
                className="h-8 w-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto studio-scroll">
              {!result ? (
                <>
                  {/* Quick-Fill Example Chips */}
                  <div className="space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Testar com 1 clique (Colar Roteiro de Exemplo)
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleLoadExample('dinfacil_fgts')}
                        className="px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/70 text-emerald-900 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{EXAMPLE_SCRIPTS.dinfacil_fgts.label}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLoadExample('clearcreditpath_auto')}
                        className="px-3 py-1.5 rounded-lg border border-blue-200 bg-blue-50/70 hover:bg-blue-100/70 text-blue-900 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5 text-blue-600" />
                        <span>{EXAMPLE_SCRIPTS.clearcreditpath_auto.label}</span>
                      </button>
                    </div>
                  </div>

                  {/* Optional Title */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="quiz-title-input"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Nome do Funil (opcional)
                    </label>
                    <input
                      id="quiz-title-input"
                      type="text"
                      value={customTitle}
                      onChange={(e) => setCustomTitle(e.target.value)}
                      placeholder="Ex: Dinfacil — Antecipação FGTS"
                      className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-slate-900"
                    />
                  </div>

                  {/* Raw Script Textarea */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="raw-script-textarea"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Cole seu roteiro bruto (perguntas numeradas, -, *, [ ], faixas R$/$, ou email/nome/zip)
                    </label>
                    <textarea
                      id="raw-script-textarea"
                      rows={10}
                      value={rawText}
                      onChange={(e) => setRawText(e.target.value)}
                      placeholder={`1. Qual o seu objetivo?\n- Opção A\n- Opção B\n\n2. Qual sua renda mensal?\nR$ 1.000 até R$ 15.000\n\n3. Quais benefícios prefere?\n[ ] Taxa zero\n[ ] Aprovação rápida`}
                      className="w-full p-3.5 text-xs font-mono leading-relaxed rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:border-slate-900 resize-y"
                    />
                  </div>
                </>
              ) : (
                /* Step 2: Review Structured Output */
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-emerald-950">
                        {result.summary.totalQuestions} perguntas detectadas em{' '}
                        <span className="font-mono">{result.summary.parseTimeMs}ms</span>
                      </p>
                      <p className="text-xs text-emerald-800">
                        {[
                          result.summary.byType.single_choice > 0 &&
                            `${result.summary.byType.single_choice} escolha única`,
                          result.summary.byType.multiple_choice > 0 &&
                            `${result.summary.byType.multiple_choice} múltipla escolha`,
                          result.summary.byType.chip_select > 0 &&
                            `${result.summary.byType.chip_select} chip select`,
                          result.summary.byType.range_slider > 0 &&
                            `${result.summary.byType.range_slider} slider`,
                          result.summary.byType.text_input > 0 &&
                            `${result.summary.byType.text_input} texto`,
                        ]
                          .filter(Boolean)
                          .join(' • ')}{' '}
                        — Marca inferida:{' '}
                        <strong>
                          {result.template.theme.brand === 'dinfacil'
                            ? 'Dinfacil (PT-BR)'
                            : 'ClearCreditPath (EN-US)'}
                        </strong>
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {result.template.questions.map((q, idx) => (
                      <div
                        key={q.id}
                        className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 flex items-start justify-between gap-3"
                      >
                        <div className="space-y-0.5 min-w-0">
                          <div className="text-xs font-bold text-slate-900">
                            {idx + 1}. {q.title}
                          </div>
                          {q.options && (
                            <div className="text-[11px] text-slate-500 truncate">
                              {q.options.map((o) => o.label).join(' · ')}
                            </div>
                          )}
                          {q.sliderConfig && (
                            <div className="text-[11px] font-mono text-slate-500">
                              Range: {q.sliderConfig.prefix}
                              {q.sliderConfig.min} → {q.sliderConfig.prefix}
                              {q.sliderConfig.max} (step {q.sliderConfig.step})
                            </div>
                          )}
                          {q.inputConfig && (
                            <div className="text-[11px] font-mono text-slate-500">
                              Validação: {q.inputConfig.validationType}
                            </div>
                          )}
                        </div>
                        <span className="shrink-0 text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                          {q.type}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3">
              {!result ? (
                <>
                  <span className="text-[11px] text-slate-500 inline-flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-amber-500" />
                    100% client-side TypeScript parser
                  </span>
                  <button
                    type="button"
                    disabled={!rawText.trim() || parsing}
                    onClick={handleStructure}
                    className="h-10 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {parsing ? 'IA estruturando funil...' : 'Estruturar Quiz'}
                    </span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setResult(null)}
                    className="h-10 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
                  >
                    Voltar e Editar Texto
                  </button>
                  <button
                    type="button"
                    onClick={handleApplyToStudio}
                    className="h-10 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
                  >
                    <span>Aplicar no Player &amp; Abrir Editor</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
