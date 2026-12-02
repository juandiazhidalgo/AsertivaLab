import React from 'react';
import { X, CheckCircle2, AlertOctagon, RefreshCw, Layers } from 'lucide-react';
import { METHODOLOGY_INFO } from '../data/presets';

interface MethodologyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MethodologyModal: React.FC<MethodologyModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl border border-stone-200 flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between bg-stone-50">
          <div>
            <h2 className="text-lg font-bold text-stone-900">
              Marco de Análisis Crítico del Discurso (ACD)
            </h2>
            <p className="text-xs text-stone-500">
              Metodología sociolingüística y Comunicación No Violenta (CNV)
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm text-stone-700">
          {/* 3 Pillars */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-amber-600" />
              Los Tres Ejes Metodológicos
            </h3>
            <div className="grid gap-3">
              {METHODOLOGY_INFO.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl border border-stone-200 bg-stone-50/50 hover:bg-stone-50 transition-colors"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-semibold text-stone-900 text-sm">
                      {item.pillar}
                    </span>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-stone-200/70 text-stone-700">
                      {item.tag}
                    </span>
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 3 Assertive Levels Table */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
              <RefreshCw className="w-4 h-4 text-emerald-600" />
              Taxonomía de Reescritura Asertiva
            </h3>
            <div className="border border-stone-200 rounded-xl overflow-hidden text-xs">
              <table className="w-full text-left border-collapse">
                <thead className="bg-stone-100 text-stone-800 font-semibold border-b border-stone-200">
                  <tr>
                    <th className="py-2.5 px-3">Nivel de Asertividad</th>
                    <th className="py-2.5 px-3">Enfoque Estratégico</th>
                    <th className="py-2.5 px-3">Casos de Uso</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200">
                  <tr>
                    <td className="py-2.5 px-3 font-medium text-stone-900">
                      Directo / Profesional
                    </td>
                    <td className="py-2.5 px-3 text-stone-600">
                      Breve, claro y enfocado en hechos concretos desprovistos de adjetivación emocional.
                    </td>
                    <td className="py-2.5 px-3 text-stone-500">
                      Correos corporativos, solicitudes ejecutivas, tickets técnicos.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-medium text-stone-900">
                      Colaborativo / De Mediación
                    </td>
                    <td className="py-2.5 px-3 text-stone-600">
                      Centrado en la relación, corresponsabilidad y búsqueda de soluciones conjuntas.
                    </td>
                    <td className="py-2.5 px-3 text-stone-500">
                      Discusiones de equipo, parejas, resolución de fricciones interdepartamentales.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-medium text-stone-900">
                      Establecimiento de Límites
                    </td>
                    <td className="py-2.5 px-3 text-stone-600">
                      Firme, respetuoso y delimitador de responsabilidad sin caer en agresividad.
                    </td>
                    <td className="py-2.5 px-3 text-stone-500">
                      Frenar extralimitaciones de alcance, horarios o tratos descorteses.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Golden Rules */}
          <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200/80 text-xs text-amber-950 space-y-1.5">
            <div className="font-semibold flex items-center gap-1.5 text-amber-900">
              <CheckCircle2 className="w-4 h-4 text-amber-700" />
              Principio Fundamental: De la Acusación a la Propuesta
            </div>
            <p className="text-amber-900/80 leading-relaxed">
              La reactividad lingüística (juicios de valor, segunda persona acusatoria y absolutos como <em>«siempre»</em> o <em>«nunca»</em>) activa inmediatamente el cerebro reptiliano y la corteza defensiva del receptor. La reformulación asertiva traslada el foco a <strong>hechos verificables</strong> y <strong>peticiones concretas</strong>.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-stone-200 bg-stone-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-stone-900 text-stone-100 hover:bg-stone-800 transition-colors"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};
