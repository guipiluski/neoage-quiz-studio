'use client';

import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  ListChecks,
  Palette,
  Plus,
  Sliders,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  BackgroundStyle,
  BrandId,
  ButtonStyle,
  EnterAnimation,
  LayoutPreset,
  QuestionType,
  SelectAnimation,
} from '@/types/quiz';
import { useStudio } from '@/context/StudioContext';
import { CURATED_SWATCHES } from '@/data/seedTemplates';
import { getContrastTextColor } from '@/lib/colorUtils';

type EditorTab = 'brand' | 'buttons' | 'motion';

interface StudioEditorProps {
  activeStepIndex: number;
  onSelectStep: (idx: number) => void;
}

const LAYOUT_PRESETS: {
  id: LayoutPreset;
  name: string;
  ref: string;
  desc: string;
  applyPatch: {
    layoutPreset: LayoutPreset;
    background: BackgroundStyle;
    buttonStyle: ButtonStyle;
  };
}[] = [
  {
    id: 'gamified_tactile',
    name: 'Gamified Tactile',
    ref: 'Estilo Duolingo',
    desc: 'Fundo claro, barra grossa e botões 3D com borda inferior tátil.',
    applyPatch: {
      layoutPreset: 'gamified_tactile',
      background: 'solid_clean',
      buttonStyle: 'tactile_3d',
    },
  },
  {
    id: 'fintech_card',
    name: 'Fintech Card',
    ref: 'Estilo Revolut',
    desc: 'Fundo institucional colorido com card branco elevado e CTA pill.',
    applyPatch: {
      layoutPreset: 'fintech_card',
      background: 'colored_frame',
      buttonStyle: 'flat_bordered',
    },
  },
  {
    id: 'calm_minimalist',
    name: 'Calm Minimalist',
    ref: 'Estilo Breeze',
    desc: 'Off-white orgânico, progresso fino e opções suaves com alto respiro.',
    applyPatch: {
      layoutPreset: 'calm_minimalist',
      background: 'solid_clean',
      buttonStyle: 'pill_soft',
    },
  },
];

const BACKGROUND_OPTIONS: { id: BackgroundStyle; label: string; hint: string }[] = [
  { id: 'solid_clean', label: 'Solid Clean', hint: 'Branco / Off-white' },
  { id: 'brand_gradient', label: 'Brand Mesh', hint: 'Bloom suave da marca' },
  { id: 'colored_frame', label: 'Card Container', hint: 'Frame na cor primária' },
  { id: 'dark_fintech', label: 'Dark Fintech', hint: 'Slate 950 alto contraste' },
];

const BUTTON_STYLES: { id: ButtonStyle; label: string; hint: string }[] = [
  { id: 'flat_bordered', label: 'Flat Bordered', hint: 'Borda limpa 1px' },
  { id: 'tactile_3d', label: '3D Tactile', hint: 'Duolingo border-b-4' },
  { id: 'pill_soft', label: 'Pill Soft', hint: 'Pílula arredondada' },
  { id: 'glass', label: 'Glass Translucent', hint: 'Superfície translúcida' },
];

const ENTER_ANIMATIONS: { id: EnterAnimation; label: string; hint: string }[] = [
  { id: 'slide_horizontal', label: 'Slide Horizontal', hint: 'Deslize lateral suave' },
  { id: 'stagger_cascade', label: 'Staggered Cascade', hint: 'Opções entram em cascata' },
  { id: 'scale_fade', label: 'Scale Fade', hint: 'Zoom sutil com fade' },
  { id: 'instant', label: 'Instant (0ms)', hint: 'Teste de latência zero' },
];

const SELECT_ANIMATIONS: { id: SelectAnimation; label: string; hint: string }[] = [
  { id: 'pulse_check', label: 'Pulse + Checkmark', hint: 'Pulso tátil ao marcar' },
  { id: 'dim_siblings', label: 'Dim Siblings', hint: 'Foco total na escolhida' },
  { id: 'instant_advance', label: 'Instant Advance', hint: 'Avança imediatamente' },
];

const QUESTION_TYPES: { id: QuestionType; label: string }[] = [
  { id: 'single_choice', label: 'Escolha Única' },
  { id: 'multiple_choice', label: 'Múltipla Escolha' },
  { id: 'chip_select', label: 'Chips (Word-Bank)' },
  { id: 'range_slider', label: 'Range Slider' },
  { id: 'text_input', label: 'Input de Texto' },
];

export function StudioEditor({ activeStepIndex, onSelectStep }: StudioEditorProps) {
  const {
    activeTemplate,
    updateActiveTheme,
    updateActiveTemplate,
    updateQuestion,
    reorderQuestions,
    addQuestion,
    deleteQuestion,
  } = useStudio();

  const [tab, setTab] = useState<EditorTab>('brand');
  const [expandedQuestionId, setExpandedQuestionId] = useState<string | null>(
    activeTemplate.questions[0]?.id ?? null
  );

  const { theme } = activeTemplate;
  const contrastLabel =
    getContrastTextColor(theme.primaryColor) === '#FFFFFF'
      ? 'Texto Branco (#FFF)'
      : 'Texto Escuro (#0F172A)';

  const handleBrandSwitch = (brand: BrandId) => {
    updateActiveTemplate((prev) => ({
      ...prev,
      locale: brand === 'dinfacil' ? 'pt-BR' : 'en-US',
      theme: {
        ...prev.theme,
        brand,
        primaryColor: brand === 'dinfacil' ? '#10B981' : '#1E3A8A',
      },
    }));
  };

  return (
    <aside className="bg-white border border-slate-200 rounded-2xl flex flex-col overflow-hidden h-full">
      {/* 3-Tab Switcher */}
      <div
        role="tablist"
        aria-label="Abas do Editor"
        className="grid grid-cols-3 border-b border-slate-200 bg-slate-50/80 p-1.5 gap-1 shrink-0"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'brand'}
          onClick={() => setTab('brand')}
          className={`py-2 px-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
            tab === 'brand'
              ? 'bg-white text-slate-900 border border-slate-200/80'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Brand &amp; Presets</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'buttons'}
          onClick={() => setTab('buttons')}
          className={`py-2 px-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
            tab === 'buttons'
              ? 'bg-white text-slate-900 border border-slate-200/80'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Palette className="w-3.5 h-3.5" />
          <span>Buttons &amp; Cor</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'motion'}
          onClick={() => setTab('motion')}
          className={`py-2 px-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
            tab === 'motion'
              ? 'bg-white text-slate-900 border border-slate-200/80'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <ListChecks className="w-3.5 h-3.5" />
          <span>Motion &amp; Etapas</span>
        </button>
      </div>

      {/* Scrollable Editor Body */}
      <div className="flex-1 overflow-y-auto studio-scroll p-4 space-y-6">
        {/* TAB 1: BRAND & LAYOUT PRESETS */}
        {tab === 'brand' && (
          <>
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Brand Identity (White-Label)
                </h3>
                <span className="text-[10px] font-mono text-slate-400">
                  {activeTemplate.locale}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    {
                      id: 'dinfacil' as BrandId,
                      name: 'Dinfacil',
                      sub: 'Brasil • PT-BR',
                      dot: '#10B981',
                    },
                    {
                      id: 'clearcreditpath' as BrandId,
                      name: 'ClearCreditPath',
                      sub: 'Estados Unidos • EN-US',
                      dot: '#1E3A8A',
                    },
                  ] as const
                ).map((b) => {
                  const active = theme.brand === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => handleBrandSwitch(b.id)}
                      className={`p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                        active
                          ? 'bg-slate-900 border-slate-900 text-white'
                          : 'bg-white border-slate-200 text-slate-800 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: b.dot }}
                        />
                        <span className="text-xs font-bold truncate">{b.name}</span>
                      </div>
                      <p
                        className={`text-[11px] mt-1 ${
                          active ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {b.sub}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Layout Presets (1-Clique)
              </h3>
              <div className="space-y-2">
                {LAYOUT_PRESETS.map((preset) => {
                  const active = theme.layoutPreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => updateActiveTheme(preset.applyPatch)}
                      className={`w-full p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                        active
                          ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900">
                          {preset.name}
                        </span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                          {preset.ref}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                        {preset.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Background Surface
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {BACKGROUND_OPTIONS.map((bg) => {
                  const active = theme.background === bg.id;
                  return (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => updateActiveTheme({ background: bg.id })}
                      className={`p-2.5 rounded-xl border text-left cursor-pointer transition-colors ${
                        active
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
                      }`}
                    >
                      <div className="text-xs font-semibold">{bg.label}</div>
                      <div
                        className={`text-[10px] mt-0.5 ${
                          active ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {bg.hint}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {/* TAB 2: BUTTONS & COLORS */}
        {tab === 'buttons' && (
          <>
            <section className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Estilo dos Botões
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {BUTTON_STYLES.map((btn) => {
                  const active = theme.buttonStyle === btn.id;
                  return (
                    <button
                      key={btn.id}
                      type="button"
                      onClick={() => updateActiveTheme({ buttonStyle: btn.id })}
                      className={`p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                        active
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
                      }`}
                    >
                      <div className="text-xs font-bold">{btn.label}</div>
                      <div
                        className={`text-[10px] mt-0.5 ${
                          active ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {btn.hint}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Cor Primária &amp; Botões
                </h3>
                <span className="text-[10px] font-mono text-slate-500">
                  {theme.primaryColor.toUpperCase()}
                </span>
              </div>

              {/* 5 Curated Swatches */}
              <div className="space-y-1.5">
                {CURATED_SWATCHES.map((sw) => {
                  const active =
                    theme.primaryColor.toLowerCase() === sw.hex.toLowerCase();
                  return (
                    <button
                      key={sw.hex}
                      type="button"
                      onClick={() => updateActiveTheme({ primaryColor: sw.hex })}
                      className={`w-full px-3 py-2 rounded-xl border flex items-center justify-between cursor-pointer transition-colors ${
                        active
                          ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <span
                          className="h-5 w-5 rounded-md border border-black/10 shrink-0"
                          style={{ backgroundColor: sw.hex }}
                        />
                        <span className="text-xs font-semibold text-slate-800">
                          {sw.name}
                        </span>
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        {sw.hex}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Free Color Picker + Automatic Contrast Indicator */}
              <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <label
                    htmlFor="custom-primary-color"
                    className="text-xs font-semibold text-slate-700"
                  >
                    Color Picker Livre
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="custom-primary-color"
                      type="color"
                      value={theme.primaryColor}
                      onChange={(e) =>
                        updateActiveTheme({ primaryColor: e.target.value })
                      }
                      className="h-8 w-10 rounded cursor-pointer border border-slate-300 bg-white p-0.5"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-200/80">
                  <span className="text-slate-500">Contraste automático (WCAG):</span>
                  <span className="font-mono font-semibold text-slate-700">
                    {contrastLabel}
                  </span>
                </div>
              </div>
            </section>
          </>
        )}

        {/* TAB 3: MOTION & GRANULAR QUESTIONS EDITOR */}
        {tab === 'motion' && (
          <>
            <section className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5" />
                <span>Motion &amp; Micro-interações</span>
              </h3>

              <div className="space-y-2">
                <label className="block text-[11px] font-semibold text-slate-600">
                  Animação de Entrada
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {ENTER_ANIMATIONS.map((anim) => {
                    const active = theme.enterAnimation === anim.id;
                    return (
                      <button
                        key={anim.id}
                        type="button"
                        onClick={() => updateActiveTheme({ enterAnimation: anim.id })}
                        className={`p-2 rounded-lg border text-left cursor-pointer transition-colors ${
                          active
                            ? 'bg-slate-900 border-slate-900 text-white'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <div className="text-[11px] font-bold">{anim.label}</div>
                        <div
                          className={`text-[10px] ${
                            active ? 'text-slate-300' : 'text-slate-400'
                          }`}
                        >
                          {anim.hint}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-[11px] font-semibold text-slate-600">
                  Animação de Escolha
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {SELECT_ANIMATIONS.map((anim) => {
                    const active = theme.selectAnimation === anim.id;
                    return (
                      <button
                        key={anim.id}
                        type="button"
                        onClick={() => updateActiveTheme({ selectAnimation: anim.id })}
                        className={`p-2 rounded-lg border text-left cursor-pointer transition-colors ${
                          active
                            ? 'bg-slate-900 border-slate-900 text-white'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <div className="text-[11px] font-bold leading-tight">
                          {anim.label}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            <div className="border-t border-slate-200" />

            {/* Reorderable Granular Question Editor */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Etapas do Funil ({activeTemplate.questions.length})
                </h3>
                <button
                  type="button"
                  onClick={addQuestion}
                  className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Adicionar</span>
                </button>
              </div>

              <div className="space-y-2">
                {activeTemplate.questions.map((q, idx) => {
                  const isExpanded = expandedQuestionId === q.id;
                  const isCurrentInPreview = activeStepIndex === idx;

                  return (
                    <div
                      key={q.id}
                      className={`rounded-xl border overflow-hidden transition-colors ${
                        isCurrentInPreview
                          ? 'border-slate-900 bg-slate-50/70'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="px-3 py-2.5 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setExpandedQuestionId(isExpanded ? null : q.id);
                            onSelectStep(idx);
                          }}
                          className="flex-1 text-left flex items-center gap-2 min-w-0 cursor-pointer"
                        >
                          <span
                            className={`h-5 w-5 rounded-md text-[10px] font-mono font-bold flex items-center justify-center shrink-0 ${
                              isCurrentInPreview
                                ? 'bg-slate-900 text-white'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-900 truncate">
                              {q.title}
                            </p>
                            <p className="text-[10px] font-mono text-slate-400">
                              {q.type}
                            </p>
                          </div>
                        </button>

                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => reorderQuestions(idx, idx - 1)}
                            aria-label="Mover para cima"
                            className="p-1 rounded hover:bg-slate-200/70 text-slate-500 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === activeTemplate.questions.length - 1}
                            onClick={() => reorderQuestions(idx, idx + 1)}
                            aria-label="Mover para baixo"
                            className="p-1 rounded hover:bg-slate-200/70 text-slate-500 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedQuestionId(isExpanded ? null : q.id)
                            }
                            aria-label="Expandir pergunta"
                            className="p-1 rounded hover:bg-slate-200/70 text-slate-500 cursor-pointer"
                          >
                            {isExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="px-3 pb-3 pt-2 border-t border-slate-200/80 space-y-3 bg-white">
                          <div className="space-y-1">
                            <label className="text-[11px] font-semibold text-slate-600">
                              Pergunta
                            </label>
                            <input
                              type="text"
                              value={q.title}
                              onChange={(e) =>
                                updateQuestion(q.id, { title: e.target.value })
                              }
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-slate-900"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[11px] font-semibold text-slate-600">
                              Subtítulo (opcional)
                            </label>
                            <input
                              type="text"
                              value={q.subtitle ?? ''}
                              onChange={(e) =>
                                updateQuestion(q.id, { subtitle: e.target.value })
                              }
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-slate-900"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                              <label className="text-[11px] font-semibold text-slate-600">
                                Tipo de Input
                              </label>
                              <select
                                value={q.type}
                                onChange={(e) => {
                                  const nextType = e.target.value as QuestionType;
                                  updateQuestion(q.id, {
                                    type: nextType,
                                    options:
                                      nextType === 'single_choice' ||
                                      nextType === 'multiple_choice' ||
                                      nextType === 'chip_select'
                                        ? q.options && q.options.length > 0
                                          ? q.options
                                          : [
                                              { id: `${q.id}_a`, label: 'Opção 1', tag: 'opt_1' },
                                              { id: `${q.id}_b`, label: 'Opção 2', tag: 'opt_2' },
                                            ]
                                        : q.options,
                                    sliderConfig:
                                      nextType === 'range_slider'
                                        ? q.sliderConfig ?? {
                                            min: 1000,
                                            max: 20000,
                                            step: 500,
                                            defaultValue: 5000,
                                            prefix:
                                              activeTemplate.locale === 'pt-BR' ? 'R$ ' : '$',
                                            suffix: '+',
                                          }
                                        : q.sliderConfig,
                                    inputConfig:
                                      nextType === 'text_input'
                                        ? q.inputConfig ?? {
                                            placeholder: 'Digite aqui...',
                                            validationType: 'text',
                                          }
                                        : q.inputConfig,
                                  });
                                }}
                                className="w-full px-2 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-slate-900"
                              >
                                {QUESTION_TYPES.map((t) => (
                                  <option key={t.id} value={t.id}>
                                    {t.label}
                                  </option>
                                ))}
                              </select>
                            </div>

                            {q.type === 'single_choice' && (
                              <div className="flex items-end pb-1">
                                <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={Boolean(q.autoAdvance)}
                                    onChange={(e) =>
                                      updateQuestion(q.id, {
                                        autoAdvance: e.target.checked,
                                      })
                                    }
                                    className="rounded border-slate-300"
                                  />
                                  <span>Auto-advance</span>
                                </label>
                              </div>
                            )}
                          </div>

                          {/* Options editor for choice/chip questions */}
                          {(q.type === 'single_choice' ||
                            q.type === 'multiple_choice' ||
                            q.type === 'chip_select') &&
                            q.options && (
                              <div className="space-y-1.5">
                                <div className="flex items-center justify-between">
                                  <span className="text-[11px] font-semibold text-slate-600">
                                    Opções &amp; Tags de Roteamento
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateQuestion(q.id, {
                                        options: [
                                          ...(q.options ?? []),
                                          {
                                            id: `${q.id}_opt_${Date.now().toString(36)}`,
                                            label: 'Nova opção',
                                            tag: 'nova_opcao',
                                          },
                                        ],
                                      })
                                    }
                                    className="text-[11px] font-semibold text-emerald-700 hover:underline cursor-pointer"
                                  >
                                    + Opção
                                  </button>
                                </div>
                                {q.options.map((opt, optIdx) => (
                                  <div key={opt.id} className="flex items-center gap-1.5">
                                    <input
                                      type="text"
                                      value={opt.label}
                                      onChange={(e) => {
                                        const nextOpts = [...(q.options ?? [])];
                                        nextOpts[optIdx] = {
                                          ...opt,
                                          label: e.target.value,
                                        };
                                        updateQuestion(q.id, { options: nextOpts });
                                      }}
                                      className="flex-1 px-2 py-1 text-xs rounded-md border border-slate-200 focus:outline-none focus:border-slate-900"
                                    />
                                    <input
                                      type="text"
                                      value={opt.tag}
                                      title="Tag usada no sub_id e roteamento de oferta"
                                      onChange={(e) => {
                                        const nextOpts = [...(q.options ?? [])];
                                        nextOpts[optIdx] = {
                                          ...opt,
                                          tag: e.target.value,
                                        };
                                        updateQuestion(q.id, { options: nextOpts });
                                      }}
                                      className="w-24 px-2 py-1 text-[10px] font-mono rounded-md border border-slate-200 bg-slate-50 text-slate-600 focus:outline-none focus:border-slate-900"
                                    />
                                    {q.options && q.options.length > 2 && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateQuestion(q.id, {
                                            options: q.options?.filter(
                                              (o) => o.id !== opt.id
                                            ),
                                          })
                                        }
                                        aria-label="Remover opção"
                                        className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}

                          {/* Delete question */}
                          {activeTemplate.questions.length > 1 && (
                            <div className="pt-1 flex justify-end border-t border-slate-100">
                              <button
                                type="button"
                                onClick={() => deleteQuestion(q.id)}
                                className="text-[11px] font-semibold text-red-600 hover:text-red-700 inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>Remover etapa</span>
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </div>
    </aside>
  );
}
