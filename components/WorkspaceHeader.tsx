'use client';

import React, { useState } from 'react';
import {
  BarChart3,
  Check,
  ChevronDown,
  Download,
  GitBranch,
  Layers,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { useStudio } from '@/context/StudioContext';

export type WorkspaceTab = 'studio' | 'analytics';

interface WorkspaceHeaderProps {
  activeTab: WorkspaceTab;
  onTabChange: (tab: WorkspaceTab) => void;
  onOpenPasteModal: () => void;
  onNotify: (message: string) => void;
}

export function WorkspaceHeader({
  activeTab,
  onTabChange,
  onOpenPasteModal,
  onNotify,
}: WorkspaceHeaderProps) {
  const {
    templates,
    activeTemplate,
    setActiveTemplateId,
    saveAsVariantB,
    resetDemoData,
  } = useStudio();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [exported, setExported] = useState(false);

  const handleSaveVariantB = () => {
    const created = saveAsVariantB();
    onNotify(`Variante B salva: "${created.name}" pronta para teste A/B.`);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(activeTemplate, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeTemplate.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setExported(true);
    onNotify(`JSON exportado: ${activeTemplate.id}.json`);
    setTimeout(() => setExported(false), 1800);
  };

  const handleReset = () => {
    resetDemoData();
    onNotify('Templates originais e telemetria inicial restaurados.');
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
      <div className="max-w-[1600px] mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-3">
        {/* Left: Brand Identity + Template Selector */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="h-9 px-2.5 rounded-lg bg-black flex items-center justify-center border border-slate-800/80">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logos/neoage.png"
                alt="Neoage"
                className="h-4.5 w-auto object-contain"
              />
            </div>
            <div className="hidden sm:flex flex-col leading-none">
              <span className="text-[12px] font-bold tracking-tight text-slate-900">
                Quiz Studio
              </span>
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider mt-0.5">
                AdOps Engine
              </span>
            </div>
          </div>

          <div className="h-5 w-px bg-slate-200 hidden sm:block" />

          {/* Active Template Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setDropdownOpen((o) => !o)}
              className="h-9 px-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-900 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
              aria-expanded={dropdownOpen}
              aria-haspopup="listbox"
            >
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: activeTemplate.theme.primaryColor }}
              />
              <span className="truncate max-w-[150px] sm:max-w-[200px]">
                {activeTemplate.name}
              </span>
              <span className="hidden md:inline text-[10px] font-mono px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                {activeTemplate.variantName.includes('B') ? 'Var B' : 'Var A'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            </button>

            {dropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setDropdownOpen(false)}
                />
                <div
                  role="listbox"
                  className="absolute left-0 mt-1.5 w-72 bg-white rounded-xl border border-slate-200 p-1.5 z-20"
                  style={{
                    boxShadow:
                      '0 12px 32px rgba(15, 23, 42, 0.12), 0 2px 6px rgba(15, 23, 42, 0.06)',
                  }}
                >
                  <p className="px-2.5 py-1.5 text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
                    Funis Ativos ({templates.length})
                  </p>
                  <div className="max-h-64 overflow-y-auto studio-scroll space-y-0.5">
                    {templates.map((tpl) => {
                      const isActive = tpl.id === activeTemplate.id;
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          role="option"
                          aria-selected={isActive}
                          onClick={() => {
                            setActiveTemplateId(tpl.id);
                            setDropdownOpen(false);
                          }}
                          className={`w-full px-2.5 py-2 rounded-lg text-left flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                            isActive
                              ? 'bg-slate-900 text-white'
                              : 'text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="h-2.5 w-2.5 rounded-full shrink-0 border border-white/40"
                              style={{ backgroundColor: tpl.theme.primaryColor }}
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-semibold truncate">
                                {tpl.name}
                              </div>
                              <div
                                className={`text-[10px] font-mono ${
                                  isActive ? 'text-slate-300' : 'text-slate-400'
                                }`}
                              >
                                {tpl.questions.length} etapas • {tpl.variantName}
                              </div>
                            </div>
                          </div>
                          {isActive && <Check className="w-3.5 h-3.5 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                  <div className="border-t border-slate-100 mt-1.5 pt-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false);
                        onOpenPasteModal();
                      }}
                      className="w-full px-2.5 py-2 rounded-lg text-xs font-semibold text-emerald-700 hover:bg-emerald-50 flex items-center gap-2 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Novo Quiz (Colar Roteiro)</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenPasteModal}
            className="h-9 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Novo Quiz (Colar Roteiro)</span>
            <span className="md:hidden">Novo</span>
          </button>
        </div>

        {/* Center: Main Workspace Tabs */}
        <nav
          aria-label="Modos do Workspace"
          className="hidden lg:flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200/70"
        >
          <button
            type="button"
            onClick={() => onTabChange('studio')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === 'studio'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Studio &amp; Preview</span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange('analytics')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === 'analytics'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Analytics &amp; Monetization</span>
          </button>
        </nav>

        {/* Right: Quick Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSaveVariantB}
            title="Clonar configuração atual como Variante B para Teste A/B"
            className="h-9 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <GitBranch className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden xl:inline">Salvar Variante B</span>
            <span className="xl:hidden hidden sm:inline">Var B</span>
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            title="Exportar schema JSON do quiz ativo"
            className="h-9 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            {exported ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Download className="w-3.5 h-3.5 text-slate-500" />
            )}
            <span className="hidden xl:inline">Exportar JSON</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            title="Reset Demo Data"
            className="h-9 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-red-50 hover:border-red-200 hover:text-red-700 text-slate-500 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden 2xl:inline">Reset Demo Data</span>
          </button>
        </div>
      </div>

      {/* Mobile / Tablet secondary tab bar */}
      <div className="lg:hidden border-t border-slate-100 px-4 py-2 flex items-center gap-2 bg-slate-50">
        <button
          type="button"
          onClick={() => onTabChange('studio')}
          className={`flex-1 py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'studio'
              ? 'bg-slate-900 text-white'
              : 'bg-white text-slate-600 border border-slate-200'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Studio &amp; Preview</span>
        </button>
        <button
          type="button"
          onClick={() => onTabChange('analytics')}
          className={`flex-1 py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'analytics'
              ? 'bg-slate-900 text-white'
              : 'bg-white text-slate-600 border border-slate-200'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Analytics &amp; Monetization</span>
        </button>
      </div>
    </header>
  );
}
