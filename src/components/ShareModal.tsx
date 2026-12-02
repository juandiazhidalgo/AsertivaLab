import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  X,
  Copy,
  Check,
  Share2,
  Smartphone,
  Tablet,
  Download,
  ExternalLink,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const { isInstallable, isInstalled, install } = usePWAInstall();

  if (!isOpen) return null;

  const shareUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleCopyUrl = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        throw new Error('Clipboard API unavailable');
      }
    } catch {
      try {
        const textArea = document.createElement('textarea');
        textArea.value = shareUrl;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        textArea.remove();
      } catch (err) {
        console.warn('Copy fallback error:', err);
      }
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleNativeShare = async () => {
    if (!canNativeShare) return;
    try {
      await navigator.share({
        title: 'AsertivaLab - Análisis Crítico del Discurso',
        text: 'Evalúa sesgos reactivos y transforma mensajes en comunicación asertiva.',
        url: shareUrl,
      });
      setShareFeedback('Enlace compartido');
      setTimeout(() => setShareFeedback(null), 2200);
    } catch (err: any) {
      if (err?.name !== 'AbortError') {
        handleCopyUrl();
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-lg w-full max-h-[92vh] overflow-hidden shadow-2xl border border-stone-200 flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between bg-stone-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-stone-900 text-amber-300 flex items-center justify-center">
              <Share2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900">
                Compartir en Móvil o Tablet
              </h2>
              <p className="text-xs text-stone-500">
                Escanea el QR o envía el enlace para abrir e instalar la app
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 transition-colors"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-sm text-stone-700">
          {/* QR Code Box */}
          <div className="flex flex-col items-center justify-center p-5 rounded-2xl bg-stone-50 border border-stone-200/90 text-center space-y-3">
            <div className="p-3 bg-white rounded-xl border border-stone-200 shadow-xs">
              <QRCodeSVG
                value={shareUrl || 'https://asertivalab.app'}
                size={168}
                bgColor="#ffffff"
                fgColor="#1c1917"
                level="M"
              />
            </div>
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-stone-900 flex items-center justify-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-amber-700" />
                <Tablet className="w-3.5 h-3.5 text-amber-700" />
                <span>Apunta con la cámara de tu teléfono o tablet</span>
              </p>
              <p className="text-[11px] text-stone-500">
                Se abrirá directamente en el navegador del otro dispositivo
              </p>
            </div>
          </div>

          {/* Copy / Share Link */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-stone-500 block">
              Enlace Directo de la Aplicación
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareUrl}
                onClick={(e) => (e.target as HTMLInputElement).select()}
                className="flex-1 px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs font-mono text-stone-700 focus:outline-hidden truncate"
              />
              <button
                onClick={handleCopyUrl}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-amber-300 text-xs font-semibold transition-colors shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar</span>
                  </>
                )}
              </button>
            </div>

            {canNativeShare && (
              <button
                onClick={handleNativeShare}
                className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-100 hover:bg-amber-200/80 text-amber-950 border border-amber-200 text-xs font-semibold transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>
                  {shareFeedback || 'Enviar por WhatsApp, AirDrop, Telegram o Correo'}
                </span>
              </button>
            )}
          </div>

          {/* Direct install action if available on current device */}
          {!isInstalled && isInstallable && (
            <button
              onClick={install}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors shadow-xs"
            >
              <Download className="w-4 h-4" />
              <span>Instalar como App en este dispositivo ahora</span>
            </button>
          )}

          {/* Instructions for Android & iOS/iPadOS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/80 space-y-1.5">
              <div className="text-xs font-bold text-stone-900">
                Android (Móvil / Tablet)
              </div>
              <p className="text-[11px] text-stone-600 leading-relaxed">
                Abre el enlace en <strong>Chrome</strong> y pulsa{' '}
                <strong>«Instalar aplicación»</strong> o el menú <strong>⋮ → Añadir a pantalla de inicio</strong>.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/80 space-y-1.5">
              <div className="text-xs font-bold text-stone-900">
                iPhone / iPad (iOS)
              </div>
              <p className="text-[11px] text-stone-600 leading-relaxed">
                Abre el enlace en <strong>Safari</strong>, pulsa el icono{' '}
                <strong>Compartir</strong> y elige{' '}
                <strong>«Añadir a pantalla de inicio»</strong>.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-stone-200 bg-stone-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-stone-900 text-stone-100 hover:bg-stone-800 transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
