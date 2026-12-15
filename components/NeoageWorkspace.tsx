'use client';

import React, { useState } from 'react';
import { Monitor, Smartphone, CheckCircle2 } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStudio } from '@/context/StudioContext';
import { WorkspaceHeader, WorkspaceTab } from '@/components/WorkspaceHeader';
import { StudioEditor } from '@/components/StudioEditor';
import { QuizPlayer } from '@/components/QuizPlayer';
import { PasteToQuizModal } from '@/components/PasteToQuizModal';
import { AnalyticsDashboard } from '@/components/AnalyticsDashboard';

export function NeoageWorkspace() {
  const { activeTemplate, saveAsVariantB } = useStudio();

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('studio');
  const [viewport, setViewport] = useState<'mobile' | 'desktop'>('mobile');
  const [pasteModalOpen, setPasteModalOpen] = useState(false);
  const [forcedStepIndex, setForcedStepIndex] = useState<number | null>(null);
  const [currentPreviewStep, setCurrentPreviewStep] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F8]">
      <WorkspaceHeader
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenPasteModal={() => setPasteModalOpen(true)}
        onNotify={notify}
      />

      <main className="flex-1">
        {activeTab === 'studio' ? (
          <div className="max-w-[1600px] mx-auto px-4 lg:px-6 py-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Panel: Visual & Granular Content Studio */}
            <div className="lg:col-span-4 xl:col-span-4 lg:sticky lg:top-20 lg:h-[calc(100vh-104px)]">
              <StudioEditor
                activeStepIndex={currentPreviewStep}
                onSelectStep={(idx) => setForcedStepIndex(idx)}
              />
            </div>

            {/* Right Panel: Interactive Live Player + Viewport Switcher */}
            <div className="lg:col-span-8 xl:col-span-8 flex flex-col gap-3">
              {/* Preview Toolbar */}
              <div className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                  <span className="text-xs font-bold text-slate-900 truncate">
                    Live Interactive Preview
                  </span>
                  <span className="hidden sm:inline text-[11px] font-mono text-slate-400">
                    • {activeTemplate.theme.layoutPreset} / {activeTemplate.theme.buttonStyle}
                  </span>
                </div>

                {/* Mobile vs Desktop Viewport Switcher */}
                <div
                  className="inline-flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200/70"
                  role="group"
                  aria-label="Alternar Viewport"
                >
                  <button
                    type="button"
                    onClick={() => setViewport('mobile')}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      viewport === 'mobile'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Mobile (390px)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewport('desktop')}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      viewport === 'desktop'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    <span>Desktop (100%)</span>
                  </button>
                </div>
              </div>

              {/* Player Canvas */}
              <div className="w-full">
                <QuizPlayer
                  template={activeTemplate}
                  viewport={viewport}
                  forcedStepIndex={forcedStepIndex}
                  onStepChange={(idx) => {
                    setCurrentPreviewStep(idx);
                    setForcedStepIndex(null);
                  }}
                />
              </div>
            </div>
          </div>
        ) : (
          <AnalyticsDashboard
            onSaveVariantB={() => {
              const created = saveAsVariantB();
              notify(`Variante B criada: "${created.name}"`);
            }}
          />
        )}
      </main>

      {/* Paste-to-Quiz Modal */}
      <PasteToQuizModal
        open={pasteModalOpen}
        onClose={() => setPasteModalOpen(false)}
        onCreated={(name) => {
          setActiveTab('studio');
          notify(`Funil "${name}" estruturado e carregado no Player!`);
        }}
      />

      {/* Subtle Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 border border-slate-700"
            style={{
              boxShadow: '0 12px 32px rgba(15, 23, 42, 0.25)',
            }}
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
