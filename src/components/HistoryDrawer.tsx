import React from 'react';
import { X, Trash2, ArrowUpRight, Clock, Scale } from 'lucide-react';
import { AnalysisRecord } from '../types';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  records: AnalysisRecord[];
  onSelectRecord: (record: AnalysisRecord) => void;
  onClearHistory: () => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  isOpen,
  onClose,
  records,
  onSelectRecord,
  onClearHistory,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-stone-900/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white h-full shadow-2xl border-l border-stone-200 flex flex-col">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-stone-700" />
            <h2 className="text-sm font-bold text-stone-900">
              Historial de Evaluaciones ({records.length})
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {records.length > 0 && (
              <button
                onClick={onClearHistory}
                className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                title="Limpiar todo el historial"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {records.length === 0 ? (
            <div className="text-center py-12 text-stone-400 text-xs">
              <Scale className="w-8 h-8 mx-auto mb-2 text-stone-300" />
              <p>Aún no has evaluado ningún texto.</p>
              <p className="mt-1">Los análisis que realices se guardarán aquí.</p>
            </div>
          ) : (
            records.map((rec) => {
              const dateStr = new Date(rec.timestamp).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              });

              return (
                <div
                  key={rec.id}
                  onClick={() => {
                    onSelectRecord(rec);
                    onClose();
                  }}
                  className="p-3.5 rounded-xl border border-stone-200 bg-stone-50/70 hover:bg-stone-100 hover:border-stone-300 cursor-pointer transition-all group"
                >
                  <div className="flex items-center justify-between text-[11px] text-stone-400 mb-1.5">
                    <span className="font-semibold text-stone-700 uppercase tracking-wider">
                      {rec.context}
                    </span>
                    <span>{dateStr}</span>
                  </div>

                  <p className="text-xs font-serif-quote italic text-stone-800 line-clamp-2 mb-2">
                    «{rec.originalText}»
                  </p>

                  <div className="flex items-center justify-between pt-2 border-t border-stone-200/60 text-[11px]">
                    <span
                      className={`font-medium px-2 py-0.5 rounded-full ${
                        rec.data.isAlreadyAssertive
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {rec.data.mecanismoReactivo}
                    </span>

                    <span className="text-stone-400 group-hover:text-stone-900 flex items-center gap-0.5 font-medium transition-colors">
                      Ver <ArrowUpRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
