import React, { useState } from 'react';
import { Sparkles, Check, Copy, ArrowRight, Wand2, ShieldCheck, AlertCircle } from 'lucide-react';

interface PracticeSandboxProps {
  initialText?: string;
  onEvaluateDraft: (draft: string) => void;
  isLoading: boolean;
}

export const PracticeSandbox: React.FC<PracticeSandboxProps> = ({
  initialText = '',
  onEvaluateDraft,
  isLoading,
}) => {
  const [draft, setDraft] = useState(initialText);
  const [copied, setCopied] = useState(false);

  // Quick client-side heuristic checks to give instant feedback
  const lower = draft.toLowerCase();
  const hasAbsoluteQuantifier =
    /\b(siempre|nunca|jamas|jamás|todo el mundo|nadie|todos)\b/i.test(lower);
  const hasAccusatorySecondPerson =
    /\b(tú siempre|tú nunca|tú no|haces lo que|no te importa|eres un|no sabes)\b/i.test(lower);
  const hasFirstPersonObjective =
    /\b(yo percibo|yo observo|necesito|propongo|mi objetivo|me gustaría|he revisado)\b/i.test(lower);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(draft);
      } else {
        throw new Error('Clipboard API unavailable');
      }
    } catch {
      try {
        const textArea = document.createElement('textarea');
        textArea.value = draft;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        textArea.remove();
      } catch (e) {
        console.warn('Fallback copy error:', e);
      }
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-xs p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
        <div className="flex items-center gap-2">
          <Wand2 className="w-5 h-5 text-amber-600" />
          <h3 className="font-bold text-stone-900 text-base">
            Laboratorio de Reescritura Guiada
          </h3>
        </div>
        <span className="text-xs text-stone-500">
          Personaliza o practica tu propia formulación asertiva
        </span>
      </div>

      <div>
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Escribe tu propia versión asertiva o modifica una propuesta aquí para verificar su calibración..."
          rows={3}
          className="w-full p-3.5 rounded-xl border border-stone-200 focus:border-stone-400 focus:outline-hidden text-sm text-stone-900 font-sans leading-relaxed resize-y bg-stone-50/50"
        />
      </div>

      {/* Real-time linguistic checklist */}
      {draft.trim().length > 5 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
          {/* Check 1 */}
          <div
            className={`p-2.5 rounded-lg border text-xs flex items-start gap-2 ${
              hasAbsoluteQuantifier
                ? 'bg-rose-50/60 border-rose-200 text-rose-900'
                : 'bg-emerald-50/60 border-emerald-200 text-emerald-900'
            }`}
          >
            {hasAbsoluteQuantifier ? (
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
            ) : (
              <Check className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
            )}
            <div>
              <span className="font-semibold block">Absolutos («siempre/nunca»):</span>
              <span className="text-[11px] opacity-90">
                {hasAbsoluteQuantifier
                  ? 'Contiene generalizaciones absolutistas.'
                  : 'Libre de cuantificadores absolutos.'}
              </span>
            </div>
          </div>

          {/* Check 2 */}
          <div
            className={`p-2.5 rounded-lg border text-xs flex items-start gap-2 ${
              hasAccusatorySecondPerson
                ? 'bg-rose-50/60 border-rose-200 text-rose-900'
                : 'bg-emerald-50/60 border-emerald-200 text-emerald-900'
            }`}
          >
            {hasAccusatorySecondPerson ? (
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
            ) : (
              <Check className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
            )}
            <div>
              <span className="font-semibold block">2ª Persona Acusatoria:</span>
              <span className="text-[11px] opacity-90">
                {hasAccusatorySecondPerson
                  ? 'Posible proyección de culpa detectada.'
                  : 'Estructura no culpabilizadora.'}
              </span>
            </div>
          </div>

          {/* Check 3 */}
          <div
            className={`p-2.5 rounded-lg border text-xs flex items-start gap-2 ${
              hasFirstPersonObjective
                ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900'
                : 'bg-stone-50 border-stone-200 text-stone-700'
            }`}
          >
            {hasFirstPersonObjective ? (
              <Check className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
            ) : (
              <ShieldCheck className="w-4 h-4 shrink-0 text-stone-400 mt-0.5" />
            )}
            <div>
              <span className="font-semibold block">Giro CNV / 1ª Persona:</span>
              <span className="text-[11px] opacity-90">
                {hasFirstPersonObjective
                  ? 'Usa marcadores de necesidad o propuesta.'
                  : 'Considera añadir «Propongo...» o «Observo...».'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
        <button
          onClick={handleCopy}
          disabled={!draft.trim()}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-200 text-xs font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-40 transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-emerald-700">¡Copiado!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copiar texto refinado</span>
            </>
          )}
        </button>

        <button
          onClick={() => onEvaluateDraft(draft)}
          disabled={isLoading || !draft.trim()}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-amber-300 text-xs font-semibold shadow-xs disabled:opacity-40 transition-all"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Someter Borrador a Análisis Completo</span>
        </button>
      </div>
    </div>
  );
};
