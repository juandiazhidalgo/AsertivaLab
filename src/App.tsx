import React, { useState, useEffect, useRef } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { Header } from './components/Header';
import { AnalysisConsole } from './components/AnalysisConsole';
import { AnalysisResults } from './components/AnalysisResults';
import { MethodologyModal } from './components/MethodologyModal';
import { HistoryDrawer } from './components/HistoryDrawer';
import { PracticeSandbox } from './components/PracticeSandbox';
import { ShareModal } from './components/ShareModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import {
  LinguisticAnalysis,
  AnalysisRecord,
  CommunicativeContext,
} from './types';
import { AlertCircle, BookOpen, Sparkles, Scale } from 'lucide-react';

const STORAGE_KEY = 'asertivalab_history_v1';

export default function App() {
  const [inputText, setInputText] = useState('');
  const [context, setContext] = useState<CommunicativeContext>('general');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentAnalysis, setCurrentAnalysis] = useState<LinguisticAnalysis | null>(null);
  const [lastAnalyzedText, setLastAnalyzedText] = useState('');
  const [history, setHistory] = useState<AnalysisRecord[]>([]);
  const [isMethodologyOpen, setIsMethodologyOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [practiceSeed, setPracticeSeed] = useState('');

  const resultsRef = useRef<HTMLDivElement>(null);

  // Load history from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch (e) {
      console.error('Error loading history from localStorage', e);
    }
  }, []);

  // Save history
  const saveToHistory = (record: AnalysisRecord) => {
    try {
      const updated = [record, ...history.filter((h) => h.id !== record.id)].slice(0, 30);
      setHistory(updated);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Error saving history', e);
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      console.error('Error clearing history', e);
    }
  };

  const handleAnalyze = async (textToAnalyze?: string) => {
    const text = (textToAnalyze ?? inputText).trim();
    if (!text) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          context,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Error al procesar el análisis lingüístico.');
      }

      if (result.success && result.data) {
        setCurrentAnalysis(result.data);
        setLastAnalyzedText(text);

        const newRecord: AnalysisRecord = {
          id: `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          timestamp: Date.now(),
          originalText: text,
          context,
          data: result.data,
        };

        saveToHistory(newRecord);

        // Smooth scroll to results
        setTimeout(() => {
          resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 150);
      }
    } catch (err: any) {
      console.error('Error during analysis:', err);
      setError(
        err.message ||
          'No se pudo conectar con el servidor lingüístico. Asegúrate de que el backend esté disponible.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectRecord = (record: AnalysisRecord) => {
    setInputText(record.originalText);
    setContext((record.context as CommunicativeContext) || 'general');
    setCurrentAnalysis(record.data);
    setLastAnalyzedText(record.originalText);
    setError(null);
  };

  const handleUseInPractice = (text: string) => {
    setPracticeSeed(text);
  };

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col font-sans">
      <Analytics />
      <Header
        onOpenMethodology={() => setIsMethodologyOpen(true)}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenShare={() => setIsShareOpen(true)}
        historyCount={history.length}
      />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Intro Hero Badge & Title */}
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100/90 text-amber-950 text-xs font-semibold border border-amber-200">
            <Scale className="w-3.5 h-3.5 text-amber-800" />
            <span>Laboratorio Lingüístico de Comunicación Asertiva</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
            Análisis Crítico del Discurso & Desactivación Reactiva
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
            Identifica sesgos reactivos, pasivo-agresivos o acusatorios en cualquier mensaje y
            transfórmalos en alternativas asertivas con empatía estratégica y orientación a
            soluciones.
          </p>
        </div>

        {/* Input Console */}
        <AnalysisConsole
          inputText={inputText}
          setInputText={setInputText}
          context={context}
          setContext={setContext}
          onAnalyze={() => handleAnalyze()}
          isLoading={isLoading}
        />

        {/* Error notification */}
        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-sm flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span className="font-semibold block">Error de Evaluación:</span>
              <p className="text-xs sm:text-sm text-rose-800 mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {/* Results Container */}
        {currentAnalysis && (
          <div ref={resultsRef} className="space-y-8 pt-4">
            <AnalysisResults
              analysis={currentAnalysis}
              originalText={lastAnalyzedText}
              onUseInPractice={handleUseInPractice}
            />

            {/* Guided Practice Sandbox */}
            <PracticeSandbox
              key={practiceSeed}
              initialText={practiceSeed}
              onEvaluateDraft={(draft) => {
                setInputText(draft);
                handleAnalyze(draft);
              }}
              isLoading={isLoading}
            />
          </div>
        )}

        {/* When no analysis has been run yet */}
        {!currentAnalysis && !isLoading && (
          <div className="p-8 rounded-2xl border border-stone-200 bg-white/70 text-center space-y-4 max-w-xl mx-auto">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto border border-amber-200/60">
              <Sparkles className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-stone-900 text-sm sm:text-base">
                Listo para evaluar cualquier enunciado
              </h3>
              <p className="text-xs text-stone-500 leading-relaxed">
                Escribe o pega cualquier correo, mensaje o comentario para obtener el diagnóstico
                discursivo del ACD y las 3 propuestas estratégicas de reescritura.
              </p>
            </div>
            <button
              onClick={() => setIsMethodologyOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 hover:text-amber-950 underline underline-offset-4"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Consultar los 3 ejes metodológicos</span>
            </button>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-stone-200 bg-white py-6 mt-12 text-xs text-stone-500">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <p>
            AsertivaLab · Evaluación lingüística basada en Análisis Crítico del Discurso y Comunicación No Violenta.
          </p>
          <div className="flex items-center gap-4 text-stone-400">
            <span>Directo</span>
            <span>·</span>
            <span>Colaborativo</span>
            <span>·</span>
            <span>Límites</span>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <MethodologyModal
        isOpen={isMethodologyOpen}
        onClose={() => setIsMethodologyOpen(false)}
      />

      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        records={history}
        onSelectRecord={handleSelectRecord}
        onClearHistory={handleClearHistory}
      />

      <ShareModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
      />

      <OfflineIndicator />
    </div>
  );
}
