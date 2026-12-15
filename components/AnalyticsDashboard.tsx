'use client';

import React, { useMemo } from 'react';
import {
  Activity,
  ArrowUpRight,
  DollarSign,
  Eye,
  GitBranch,
  MousePointerClick,
  TrendingUp,
} from 'lucide-react';
import { useStudio } from '@/context/StudioContext';
import { QuizTemplate, TemplateMetrics } from '@/types/quiz';

interface AnalyticsDashboardProps {
  onSaveVariantB: () => void;
}

function computeKpis(template: QuizTemplate, metrics?: TemplateMetrics) {
  const sessions = metrics?.sessionsStarted ?? 0;
  const completions = metrics?.completions ?? 0;
  const offerClicks = metrics?.offerClicks ?? 0;
  const revAff = metrics?.revenueAffiliate ?? 0;
  const revAds = metrics?.revenueAds ?? 0;

  const completionRate = sessions > 0 ? (completions / sessions) * 100 : 0;
  const offerCtr = completions > 0 ? (offerClicks / completions) * 100 : 0;
  const affiliateRps = sessions > 0 ? revAff / sessions : 0;
  const adRps = sessions > 0 ? revAds / sessions : 0;
  const totalRps = affiliateRps + adRps;

  return {
    sessions,
    completions,
    offerClicks,
    completionRate,
    offerCtr,
    affiliateRps,
    adRps,
    totalRps,
    revAff,
    revAds,
  };
}

export function AnalyticsDashboard({ onSaveVariantB }: AnalyticsDashboardProps) {
  const { templates, activeTemplate, metricsByTemplate, setActiveTemplateId } =
    useStudio();

  const metrics = metricsByTemplate[activeTemplate.id];
  const kpi = useMemo(
    () => computeKpis(activeTemplate, metrics),
    [activeTemplate, metrics]
  );

  const isBRL = activeTemplate.locale === 'pt-BR';
  const currencyPrefix = isBRL ? 'R$ ' : '$';

  const formatMoney = (val: number, decimals = 2) =>
    isBRL
      ? `R$ ${val.toFixed(decimals).replace('.', ',')}`
      : `$${val.toFixed(decimals)}`;

  // Total sessions across all templates for context badge
  const totalWorkspaceSessions = useMemo(
    () =>
      Object.values(metricsByTemplate).reduce(
        (acc, m) => acc + (m.sessionsStarted ?? 0),
        0
      ),
    [metricsByTemplate]
  );

  // Build Funnel Drop-Off Steps
  const funnelSteps = useMemo(() => {
    const baseSessions = Math.max(1, metrics?.sessionsStarted ?? 0);
    const items = activeTemplate.questions.map((q, idx) => {
      const views = metrics?.stepViews[q.id] ?? 0;
      const prevViews =
        idx === 0
          ? baseSessions
          : Math.max(1, metrics?.stepViews[activeTemplate.questions[idx - 1].id] ?? baseSessions);
      const retentionPct = Math.min(100, (views / baseSessions) * 100);
      const dropoffPct =
        idx === 0 ? 0 : Math.max(0, ((prevViews - views) / prevViews) * 100);

      return {
        id: q.id,
        stepLabel: `Etapa ${idx + 1}`,
        title: q.title,
        views,
        retentionPct,
        dropoffPct,
      };
    });

    // Final Money Page Completion row
    const lastQViews =
      activeTemplate.questions.length > 0
        ? Math.max(
            1,
            metrics?.stepViews[
              activeTemplate.questions[activeTemplate.questions.length - 1].id
            ] ?? baseSessions
          )
        : baseSessions;
    const compViews = metrics?.completions ?? 0;
    items.push({
      id: 'money_page',
      stepLabel: 'Money Page',
      title: 'Match de Oferta + Ad Slot Visualizado',
      views: compViews,
      retentionPct: Math.min(100, (compViews / baseSessions) * 100),
      dropoffPct: Math.max(0, ((lastQViews - compViews) / lastQViews) * 100),
    });

    return items;
  }, [activeTemplate, metrics]);

  // Answer distributions for questions with recorded responses
  const questionDistributions = useMemo(() => {
    return activeTemplate.questions
      .filter((q) => q.type !== 'text_input')
      .map((q) => {
        const counts = metrics?.answerCounts[q.id] ?? {};
        const entries = Object.entries(counts)
          .map(([label, count]) => ({ label, count }))
          .sort((a, b) => b.count - a.count);
        const total = entries.reduce((sum, e) => sum + e.count, 0);
        return {
          question: q,
          entries,
          total,
        };
      });
  }, [activeTemplate, metrics]);

  // A/B Comparison Rows: find siblings or compare all templates
  const abRows = useMemo(() => {
    const familyRoot = activeTemplate.parentTemplateId ?? activeTemplate.id;
    const family = templates.filter(
      (t) => t.id === familyRoot || t.parentTemplateId === familyRoot
    );
    const list = family.length > 1 ? family : templates;

    return list.map((tpl) => {
      const m = metricsByTemplate[tpl.id];
      const stats = computeKpis(tpl, m);
      return {
        template: tpl,
        stats,
      };
    });
  }, [templates, activeTemplate, metricsByTemplate]);

  const hasVariantB = templates.some(
    (t) =>
      t.parentTemplateId === (activeTemplate.parentTemplateId ?? activeTemplate.id) ||
      t.variantName.includes('B')
  );

  const affiliateSharePct =
    kpi.totalRps > 0 ? Math.round((kpi.affiliateRps / kpi.totalRps) * 100) : 90;
  const adSharePct = 100 - affiliateSharePct;

  return (
    <div className="max-w-[1440px] mx-auto px-4 lg:px-6 py-6 space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono text-slate-500">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>TELEMETRIA EM TEMPO REAL • LOCALSTORAGE</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 mt-1">
            Growth &amp; Monetization — {activeTemplate.name}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Cada resposta e clique no Quiz Player incrementa este painel instantaneamente (base total: {totalWorkspaceSessions.toLocaleString('pt-BR')} sessões).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 tabular-nums">
            Sessões do Funil: <strong className="text-slate-900">{kpi.sessions.toLocaleString('pt-BR')}</strong>
          </span>
        </div>
      </div>

      {/* 4 Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Quiz Completion Rate */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Quiz Completion Rate</span>
            <Activity className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums">
              {kpi.completionRate.toFixed(1)}
            </span>
            <span className="text-base font-bold text-slate-400">%</span>
            <span className="ml-auto text-[11px] font-mono font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
              {kpi.completions} concluídos
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-2">
            Chegaram à Money Page após {activeTemplate.questions.length} etapas
          </p>
        </div>

        {/* KPI 2: Offer CTR (Affiliate) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Offer CTR (Affiliate)</span>
            <MousePointerClick className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums">
              {kpi.offerCtr.toFixed(1)}
            </span>
            <span className="text-base font-bold text-slate-400">%</span>
            <span className="ml-auto text-[11px] font-mono font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
              {kpi.offerClicks} cliques
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-2">
            Conversão de clique qualificado em parceiro CPA/CPL
          </p>
        </div>

        {/* KPI 3: Ad Viewability & eCPM */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Ad Viewability &amp; eCPM</span>
            <Eye className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums">
              {activeTemplate.adConfig.viewabilityRate.toFixed(1)}
              <span className="text-base font-bold text-slate-400">%</span>
            </span>
            <span className="text-sm font-mono font-bold text-slate-700 tabular-nums">
              | ${activeTemplate.adConfig.simulatedEcpm.toFixed(2)}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-2">
            {activeTemplate.adConfig.adSlotLabel} • CLS 0.000
          </p>
        </div>

        {/* KPI 4: Estimated RPS (Hybrid Monetization) */}
        <div className="bg-slate-900 text-white border border-slate-900 rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
            <span>RPS Estimado (Receita/Sessão)</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-1">
            <span className="text-base font-bold text-emerald-400">
              {currencyPrefix}
            </span>
            <span className="text-3xl font-extrabold tracking-tight tabular-nums">
              {isBRL
                ? kpi.totalRps.toFixed(2).replace('.', ',')
                : kpi.totalRps.toFixed(2)}
            </span>
            <span className="ml-auto inline-flex items-center gap-0.5 text-[11px] font-mono text-emerald-300">
              <TrendingUp className="w-3 h-3" />
              Híbrido
            </span>
          </div>
          {/* Visual Split Bar: Affiliate vs Programmatic Ads */}
          <div className="mt-3 space-y-1.5">
            <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden flex">
              <div
                className="h-full bg-emerald-400"
                style={{ width: `${affiliateSharePct}%` }}
              />
              <div
                className="h-full bg-sky-400"
                style={{ width: `${adSharePct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-300 tabular-nums">
              <span>Afiliado {affiliateSharePct}% ({formatMoney(kpi.affiliateRps)})</span>
              <span>AdX {adSharePct}% ({formatMoney(kpi.adRps)})</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Funnel Drop-off + Answer Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Funnel Drop-off Chart (7 cols) */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">
                Funil de Drop-off por Etapa
              </h2>
              <p className="text-xs text-slate-500">
                Retenção acumulada e perda passo a passo até a Money Page
              </p>
            </div>
            <span className="text-[11px] font-mono text-slate-500">
              {activeTemplate.questions.length} etapas + resultado
            </span>
          </div>

          <div className="space-y-3.5 pt-1">
            {funnelSteps.map((step, i) => {
              const isFinal = step.id === 'money_page';
              return (
                <div key={step.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`shrink-0 font-mono text-[10px] font-bold px-1.5 py-0.5 rounded ${
                          isFinal
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {step.stepLabel}
                      </span>
                      <span className="font-semibold text-slate-800 truncate">
                        {step.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0 font-mono tabular-nums">
                      {i > 0 && step.dropoffPct > 0 && (
                        <span className="text-[11px] text-rose-600 font-semibold">
                          -{step.dropoffPct.toFixed(1)}%
                        </span>
                      )}
                      <span className="text-xs font-bold text-slate-900">
                        {step.views.toLocaleString('pt-BR')}
                      </span>
                      <span className="text-[11px] text-slate-400 w-10 text-right">
                        {step.retentionPct.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-[width] duration-300"
                      style={{
                        width: `${Math.max(2, step.retentionPct)}%`,
                        backgroundColor: isFinal
                          ? '#10B981'
                          : activeTemplate.theme.primaryColor,
                        opacity: isFinal ? 1 : Math.max(0.45, 1 - i * 0.09),
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Answer Distribution (5 cols) */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">
              Distribuição de Respostas (Partnerships Intel)
            </h2>
            <p className="text-xs text-slate-500">
              Segmentação declarada pelos usuários em cada etapa do funil
            </p>
          </div>

          <div className="space-y-4 max-h-[380px] overflow-y-auto studio-scroll pr-1">
            {questionDistributions.map(({ question, entries, total }, qIdx) => (
              <div
                key={question.id}
                className="pb-3.5 border-b border-slate-100 last:border-b-0 last:pb-0 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-slate-800 leading-snug">
                    Q{qIdx + 1}. {question.title}
                  </p>
                  <span className="text-[10px] font-mono text-slate-400 shrink-0 tabular-nums">
                    n={total}
                  </span>
                </div>

                {entries.length === 0 ? (
                  <p className="text-[11px] text-slate-400 italic">
                    Responda no Preview para registrar dados desta pergunta.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {entries.slice(0, 4).map((entry) => {
                      const pct = total > 0 ? (entry.count / total) * 100 : 0;
                      return (
                        <div key={entry.label} className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] gap-2">
                            <span className="text-slate-600 truncate">
                              {entry.label}
                            </span>
                            <span className="font-mono font-semibold text-slate-800 shrink-0 tabular-nums">
                              {pct.toFixed(0)}%
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-slate-800"
                              style={{ width: `${Math.max(3, pct)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* A/B Comparison Table */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">
              Comparativo Teste A/B (Variante A vs. Variante B)
            </h2>
            <p className="text-xs text-slate-500">
              Compare taxa de conclusão, CTR de afiliado e RPS entre presets e variantes salvas no Studio
            </p>
          </div>
          {!hasVariantB && (
            <button
              type="button"
              onClick={onSaveVariantB}
              className="h-9 px-3.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>Criar Variante B Agora</span>
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-mono uppercase tracking-wider text-slate-500">
                <th className="py-3 px-5 font-semibold">Funil / Variante</th>
                <th className="py-3 px-4 font-semibold">Preset Visual</th>
                <th className="py-3 px-4 font-semibold text-right">Sessões</th>
                <th className="py-3 px-4 font-semibold text-right">Completion</th>
                <th className="py-3 px-4 font-semibold text-right">Offer CTR</th>
                <th className="py-3 px-4 font-semibold text-right">eCPM Ad</th>
                <th className="py-3 px-5 font-semibold text-right">RPS Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {abRows.map(({ template: tpl, stats }) => {
                const isSelected = tpl.id === activeTemplate.id;
                const rowIsBrl = tpl.locale === 'pt-BR';
                return (
                  <tr
                    key={tpl.id}
                    onClick={() => setActiveTemplateId(tpl.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-slate-50' : 'hover:bg-slate-50/60'
                    }`}
                  >
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: tpl.theme.primaryColor }}
                        />
                        <div>
                          <div className="font-bold text-slate-900 flex items-center gap-1.5">
                            <span>{tpl.name}</span>
                            {isSelected && (
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-white">
                                Ativo
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {tpl.variantName}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-slate-600">
                      {tpl.theme.layoutPreset} • {tpl.theme.buttonStyle}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700">
                      {stats.sessions.toLocaleString('pt-BR')}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold tabular-nums text-slate-900">
                      {stats.completionRate.toFixed(1)}%
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700">
                      {stats.offerCtr.toFixed(1)}%
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700">
                      ${tpl.adConfig.simulatedEcpm.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-5 text-right font-mono font-extrabold tabular-nums text-emerald-700">
                      <span className="inline-flex items-center gap-1 justify-end">
                        {rowIsBrl
                          ? `R$ ${stats.totalRps.toFixed(2).replace('.', ',')}`
                          : `$${stats.totalRps.toFixed(2)}`}
                        <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
