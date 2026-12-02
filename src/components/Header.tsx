import React from 'react';
import { BookOpen, Scale, History, Share2 } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  onOpenMethodology: () => void;
  onOpenHistory: () => void;
  onOpenShare: () => void;
  historyCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenMethodology,
  onOpenHistory,
  onOpenShare,
  historyCount,
}) => {
  return (
    <header className="border-b border-stone-200/80 bg-white/90 backdrop-blur-md sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-stone-900 text-amber-300 flex items-center justify-center shadow-sm shrink-0">
            <Scale className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg tracking-tight text-stone-900 truncate">
                AsertivaLab
              </span>
              <span className="hidden sm:inline-block text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
                Linguistics & ACD
              </span>
            </div>
            <p className="text-xs text-stone-500 hidden md:block">
              Análisis Crítico del Discurso · Desactivación Reactiva · CNV
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <PWAInstallButton />

          <button
            onClick={onOpenShare}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-stone-700 hover:text-stone-900 bg-stone-100 hover:bg-stone-200/80 rounded-lg transition-colors border border-stone-200"
            title="Compartir en móvil o tablet"
          >
            <Share2 className="w-3.5 h-3.5 text-stone-500" />
            <span className="hidden sm:inline">Compartir</span>
          </button>

          <button
            onClick={onOpenMethodology}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-stone-700 hover:text-stone-900 bg-stone-100 hover:bg-stone-200/80 rounded-lg transition-colors border border-stone-200"
            title="Ver metodología de Análisis Crítico del Discurso"
          >
            <BookOpen className="w-3.5 h-3.5 text-stone-500" />
            <span className="hidden md:inline">Metodología</span>
            <span className="md:hidden">Guía</span>
          </button>

          <button
            onClick={onOpenHistory}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-stone-700 hover:text-stone-900 bg-stone-100 hover:bg-stone-200/80 rounded-lg transition-colors border border-stone-200 relative"
            title="Ver historial de evaluaciones"
          >
            <History className="w-3.5 h-3.5 text-stone-500" />
            <span className="hidden sm:inline">Historial</span>
            {historyCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.2 text-[10px] font-semibold bg-stone-900 text-stone-100 rounded-full">
                {historyCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
