import React, { useState } from 'react';
import {
  Copy,
  Check,
  AlertTriangle,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Layers,
  FileText,
  Table as TableIcon,
  RefreshCw,
  Sliders,
  CheckCircle2,
  HelpCircle,
  Eye,
  GitCompare,
} from 'lucide-react';
import { LinguisticAnalysis, PropuestaReescritura } from '../types';

interface AnalysisResultsProps {
  analysis: LinguisticAnalysis;
  originalText: string;
  onUseInPractice?: (text: string) => void;
}

export const AnalysisResults: React.FC<AnalysisResultsProps> = ({
  analysis,
  originalText,
  onUseInPractice,
}) => {
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'structured' | 'markdown' | 'compare'>('structured');
  const [selectedProposalToCompare, setSelectedProposalToCompare] = useState<number>(0);

  const copyToClipboard = async (text: string, sectionId: string) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error('Clipboard API not available');
      }
    } catch {
      // Fallback for iOS Safari or restricted iframe contexts
      try {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        textArea.remove();
      } catch (err) {
        console.warn('Fallback copy error:', err);
      }
    }
    setCopiedSection(sectionId);
    setTimeout(() => {
      setCopiedSection(null);
    }, 2200);
  };

  const {
    isAlreadyAssertive,
    mecanismoReactivo,
    impacto,
    logicaDemanda,
    propuestas,
    maticesLexicos,
    optimizacionEstilistica,
    formattedMarkdown,
  } = analysis;

  return (
    <div className="space-y-6">
      {/* Top Banner Status */}
      <div
        className={`p-5 rounded-2xl border transition-all ${
          isAlreadyAssertive
            ? 'bg-emerald-50/70 border-emerald-200/90 text-emerald-950'
            : 'bg-amber-50/60 border-amber-200/90 text-stone-900'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className={`p-2.5 rounded-xl shrink-0 mt-0.5 ${
                isAlreadyAssertive
                  ? 'bg-emerald-600 text-white'
                  : 'bg-amber-600 text-white'
              }`}
            >
              {isAlreadyAssertive ? (
                <ShieldCheck className="w-5 h-5" />
              ) : (
                <AlertTriangle className="w-5 h-5" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-base">
                  {isAlreadyAssertive
                    ? 'Discurso Constructivo / Asertivo'
                    : 'Sesgo Reactivo Identificado'}
                </span>
                <span
                  className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                    isAlreadyAssertive
                      ? 'bg-emerald-200/80 text-emerald-900'
                      : 'bg-amber-200/80 text-amber-950 font-semibold'
                  }`}
                >
                  {mecanismoReactivo}
                </span>
              </div>
              <p className="text-xs sm:text-sm mt-1 text-stone-600 leading-relaxed max-w-3xl">
                {impacto}
              </p>
            </div>
          </div>

          {/* Quick Copy Full Markdown Report */}
          <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
            <button
              onClick={() => copyToClipboard(formattedMarkdown, 'full-markdown')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-white hover:bg-stone-50 text-stone-800 border border-stone-200 shadow-xs hover:shadow-sm transition-all"
            >
              {copiedSection === 'full-markdown' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">¡Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-stone-500" />
                  <span>Copiar Informe Completo</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Note if text is already assertive */}
        {optimizacionEstilistica && (
          <div className="mt-3 pt-3 border-t border-emerald-200/60 text-xs text-emerald-900/90 flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold">Optimización Estilística:</span>{' '}
              {optimizacionEstilistica}
            </div>
          </div>
        )}
      </div>

      {/* View Switcher Tabs */}
      <div className="flex items-center overflow-x-auto border-b border-stone-200 pb-2 gap-2 scrollbar-none">
        <button
          onClick={() => setActiveTab('structured')}
          className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
            activeTab === 'structured'
              ? 'bg-stone-900 text-amber-300 shadow-xs'
              : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Vista Analítica</span>
        </button>

        <button
          onClick={() => setActiveTab('compare')}
          className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
            activeTab === 'compare'
              ? 'bg-stone-900 text-amber-300 shadow-xs'
              : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
          }`}
        >
          <GitCompare className="w-3.5 h-3.5" />
          <span>Comparador</span>
        </button>

        <button
          onClick={() => setActiveTab('markdown')}
          className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
            activeTab === 'markdown'
              ? 'bg-stone-900 text-amber-300 shadow-xs'
              : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Markdown Oficial</span>
        </button>
      </div>

      {/* Tab 1: Structured View */}
      {activeTab === 'structured' && (
        <div className="space-y-8 animate-in fade-in duration-150">
          {/* SECTION 1: Diagnóstico del Discurso */}
          <div className="bg-white rounded-2xl border border-stone-200 shadow-xs p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-stone-900 text-amber-300 text-xs font-bold flex items-center justify-center">
                  1
                </span>
                <h3 className="font-bold text-stone-900 text-base">
                  Diagnóstico del Discurso
                </h3>
              </div>
              <span className="text-xs font-medium text-stone-400">
                Análisis Crítico de la Demanda
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-stone-50 border border-stone-200/80">
                <div className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1">
                  Mecanismo Reactivo
                </div>
                <div className="text-stone-900 font-semibold text-sm">
                  {mecanismoReactivo}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-stone-50 border border-stone-200/80">
                <div className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1">
                  Impacto Psicológico & Comunicativo
                </div>
                <div className="text-stone-800 text-xs sm:text-sm leading-relaxed">
                  {impacto}
                </div>
              </div>
            </div>

            {/* Desglose de Lógica de la Demanda */}
            {logicaDemanda && (
              <div className="pt-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">
                  Desglose de Sesgos en el Enunciado:
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Juicios de valor */}
                  <div className="p-3 rounded-xl bg-amber-50/40 border border-amber-200/60">
                    <span className="text-[11px] font-bold text-amber-900 block mb-1">
                      Juicios de Valor
                    </span>
                    {logicaDemanda.juiciosDeValor?.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {logicaDemanda.juiciosDeValor.map((item, idx) => (
                          <span
                            key={idx}
                            className="text-xs bg-amber-100/80 text-amber-950 px-2 py-0.5 rounded-md font-mono"
                          >
                            «{item}»
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs text-stone-400 italic">
                        Ninguno detectado
                      </span>
                    )}
                  </div>

                  {/* Cuantificadores absolutos */}
                  <div className="p-3 rounded-xl bg-red-50/40 border border-red-200/60">
                    <span className="text-[11px] font-bold text-red-900 block mb-1">
                      Cuantificadores Absolutos
                    </span>
                    {logicaDemanda.cuantificadoresAbsolutos?.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {logicaDemanda.cuantificadoresAbsolutos.map((item, idx) => (
                          <span
                            key={idx}
                            className="text-xs bg-red-100/80 text-red-950 px-2 py-0.5 rounded-md font-mono font-medium"
                          >
                            «{item}»
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs text-stone-400 italic">
                        Ninguno detectado
                      </span>
                    )}
                  </div>

                  {/* Proyección de culpa */}
                  <div className="p-3 rounded-xl bg-rose-50/40 border border-rose-200/60">
                    <span className="text-[11px] font-bold text-rose-900 block mb-1">
                      Proyección de Culpa (2ª Persona)
                    </span>
                    {logicaDemanda.proyeccionCulpa?.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {logicaDemanda.proyeccionCulpa.map((item, idx) => (
                          <span
                            key={idx}
                            className="text-xs bg-rose-100/80 text-rose-950 px-2 py-0.5 rounded-md font-mono"
                          >
                            «{item}»
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs text-stone-400 italic">
                        Ninguna detectada
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* SECTION 2: Propuestas de Reescritura Asertiva */}
          <div className="bg-white rounded-2xl border border-stone-200 shadow-xs p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-stone-900 text-amber-300 text-xs font-bold flex items-center justify-center">
                  2
                </span>
                <h3 className="font-bold text-stone-900 text-base">
                  Propuestas de Reescritura Asertiva
                </h3>
              </div>
              <span className="text-xs text-stone-400">
                Tres alternativas según tu objetivo estratégico
              </span>
            </div>

            {/* Proposal Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {propuestas.map((p, idx) => {
                const isCopied = copiedSection === `propuesta-${idx}`;
                return (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-stone-200 bg-stone-50/50 hover:bg-stone-50 transition-all flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-stone-900 px-2 py-0.5 rounded-md bg-stone-200/80">
                          {p.nivel}
                        </span>
                        <button
                          onClick={() => copyToClipboard(p.texto, `propuesta-${idx}`)}
                          className="p-1 rounded-md text-stone-400 hover:text-stone-800 hover:bg-stone-200 transition-colors"
                          title="Copiar propuesta"
                        >
                          {isCopied ? (
                            <Check className="w-4 h-4 text-emerald-600" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                      </div>

                      <div className="font-serif-quote text-stone-900 text-base leading-relaxed my-2 italic p-2.5 rounded-lg bg-white border border-stone-200/70 shadow-2xs">
                        «{p.texto.replace(/^[«"]+|[»"]+$/g, '')}»
                      </div>

                      <div className="mt-2 text-xs text-stone-500 leading-normal">
                        <span className="font-semibold text-stone-700">Enfoque:</span>{' '}
                        {p.enfoque}
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-stone-200/70 flex items-center justify-between">
                      <button
                        onClick={() => {
                          setSelectedProposalToCompare(idx);
                          setActiveTab('compare');
                        }}
                        className="text-[11px] font-medium text-stone-600 hover:text-stone-900 flex items-center gap-1 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Comparar</span>
                      </button>

                      {onUseInPractice && (
                        <button
                          onClick={() => onUseInPractice(p.texto.replace(/^[«"]+|[»"]+$/g, ''))}
                          className="text-[11px] font-medium text-amber-700 hover:text-amber-900 flex items-center gap-1 transition-colors"
                        >
                          <span>Usar en Práctica</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Official Table Representation */}
            <div className="mt-4 pt-4 border-t border-stone-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
                  <TableIcon className="w-3.5 h-3.5" />
                  Tabla Comparativa Oficial de Reescritura
                </span>
              </div>
              <div className="border border-stone-200 rounded-xl overflow-x-auto text-xs">
                <table className="w-full min-w-[520px] text-left border-collapse">
                  <thead className="bg-stone-100 text-stone-800 font-semibold border-b border-stone-200">
                    <tr>
                      <th className="py-2.5 px-3 w-1/4">Nivel de Asertividad</th>
                      <th className="py-2.5 px-3 w-1/2">Propuesta de Texto</th>
                      <th className="py-2.5 px-3 w-1/4">Enfoque Estratégico</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200 bg-white">
                    {propuestas.map((p, idx) => (
                      <tr key={idx} className="hover:bg-stone-50/80 transition-colors">
                        <td className="py-2.5 px-3 font-semibold text-stone-900">
                          {p.nivel}
                        </td>
                        <td className="py-2.5 px-3 text-stone-800 font-serif-quote italic text-sm">
                          «{p.texto.replace(/^[«"]+|[»"]+$/g, '')}»
                        </td>
                        <td className="py-2.5 px-3 text-stone-600">
                          {p.enfoque}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* SECTION 3: Matices Léxicos Clave */}
          <div className="bg-white rounded-2xl border border-stone-200 shadow-xs p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-stone-900 text-amber-300 text-xs font-bold flex items-center justify-center">
                  3
                </span>
                <h3 className="font-bold text-stone-900 text-base">
                  Matices Léxicos Clave
                </h3>
              </div>
              <span className="text-xs text-stone-400">
                Desactivación de carga semántica hostil
              </span>
            </div>

            <div className="space-y-3">
              {maticesLexicos && maticesLexicos.length > 0 ? (
                maticesLexicos.map((m, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-stone-200 bg-stone-50/60 hover:bg-stone-50 transition-colors"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-2">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-50 border border-rose-200 text-rose-900 text-xs font-mono">
                        <span className="font-semibold text-rose-700">Sustituir:</span>
                        <span>«{m.sustituir.replace(/^[«"]+|[»"]+$/g, '')}»</span>
                      </div>

                      <ArrowRight className="w-4 h-4 text-stone-400 hidden sm:block shrink-0" />

                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-mono">
                        <span className="font-semibold text-emerald-700">Por:</span>
                        <span>«{m.por.replace(/^[«"]+|[»"]+$/g, '')}»</span>
                      </div>
                    </div>

                    <div className="text-xs text-stone-600 leading-relaxed mt-1">
                      <strong className="text-stone-800">Fundamentación:</strong>{' '}
                      {m.fundamentacion}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-xs text-stone-500 italic p-3">
                  No se detectaron términos hostiles críticos que requieran sustitución semántica puntual.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Compare Side-by-Side */}
      {activeTab === 'compare' && (
        <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-6 animate-in fade-in duration-150">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
            <div>
              <h3 className="font-bold text-stone-900 text-base">
                Comparador Lingüístico: Reactivo vs Asertivo
              </h3>
              <p className="text-xs text-stone-500">
                Observa la transformación de la carga emocional y sintáctica
              </p>
            </div>

            {/* Level Selector */}
            <div className="flex items-center gap-1.5">
              {propuestas.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedProposalToCompare(idx)}
                  className={`px-3 py-1 text-xs rounded-lg font-medium transition-all ${
                    selectedProposalToCompare === idx
                      ? 'bg-stone-900 text-amber-300 font-semibold'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  {p.nivel.split('/')[0]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Original Card */}
            <div className="p-5 rounded-2xl border border-rose-200 bg-rose-50/30 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-rose-800 bg-rose-100 px-2.5 py-0.5 rounded-full">
                    Enunciado Original
                  </span>
                  <span className="text-xs text-stone-400 font-mono">
                    {originalText.length} car.
                  </span>
                </div>
                <div className="text-stone-900 text-base font-serif-quote italic leading-relaxed p-4 bg-white rounded-xl border border-rose-200/60 shadow-2xs">
                  «{originalText}»
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-rose-200/50 text-xs text-rose-900/90 space-y-1">
                <span className="font-semibold block text-rose-950">
                  Riesgo de escalada:
                </span>
                <p className="text-[11px] leading-relaxed">
                  Provoca defensa instintiva, rechazo de la responsabilidad y posible respuesta en escalada simétrica.
                </p>
              </div>
            </div>

            {/* Rewritten Card */}
            {propuestas[selectedProposalToCompare] && (
              <div className="p-5 rounded-2xl border border-emerald-200 bg-emerald-50/30 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                      {propuestas[selectedProposalToCompare].nivel}
                    </span>
                    <button
                      onClick={() =>
                        copyToClipboard(
                          propuestas[selectedProposalToCompare].texto,
                          'compare-copied'
                        )
                      }
                      className="text-xs text-stone-500 hover:text-stone-900 flex items-center gap-1"
                    >
                      {copiedSection === 'compare-copied' ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700 font-semibold">¡Copiado!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copiar</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="text-stone-900 text-base font-serif-quote italic leading-relaxed p-4 bg-white rounded-xl border border-emerald-200/60 shadow-2xs">
                    «
                    {propuestas[selectedProposalToCompare].texto.replace(
                      /^[«"]+|[»"]+$/g,
                      ''
                    )}
                    »
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-emerald-200/50 text-xs text-emerald-950 space-y-1">
                  <span className="font-semibold block text-emerald-950">
                    Enfoque y Ventaja Estratégica:
                  </span>
                  <p className="text-[11px] leading-relaxed text-emerald-900">
                    {propuestas[selectedProposalToCompare].enfoque}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Strict Markdown View */}
      {activeTab === 'markdown' && (
        <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-4 animate-in fade-in duration-150">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div>
              <h3 className="font-bold text-stone-900 text-base">
                Salida Oficial en Markdown
              </h3>
              <p className="text-xs text-stone-500">
                Estructura exacta con formato para compartir en informes, tickets o documentación
              </p>
            </div>

            <button
              onClick={() => copyToClipboard(formattedMarkdown, 'tab-markdown')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-stone-900 text-amber-300 hover:bg-stone-800 transition-colors shadow-xs"
            >
              {copiedSection === 'tab-markdown' ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>¡Copiado al portapapeles!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar Markdown</span>
                </>
              )}
            </button>
          </div>

          <pre className="p-4 rounded-xl bg-stone-900 text-stone-200 font-code text-xs sm:text-sm overflow-x-auto whitespace-pre-wrap leading-relaxed border border-stone-800">
            {formattedMarkdown}
          </pre>
        </div>
      )}
    </div>
  );
};
