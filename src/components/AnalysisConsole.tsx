import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  RotateCcw,
  Zap,
  Briefcase,
  Users,
  ShieldAlert,
  HeartHandshake,
  Mic,
  Square,
  Loader2,
} from 'lucide-react';
import { CommunicativeContext } from '../types';

interface AnalysisConsoleProps {
  inputText: string;
  setInputText: (text: string) => void;
  context: CommunicativeContext;
  setContext: (context: CommunicativeContext) => void;
  onAnalyze: () => void;
  isLoading: boolean;
}

export const AnalysisConsole: React.FC<AnalysisConsoleProps> = ({
  inputText,
  setInputText,
  context,
  setContext,
  onAnalyze,
  isLoading,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const recognitionRef = useRef<any>(null);

  // Auto resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(
        Math.max(textareaRef.current.scrollHeight, 140),
        360
      )}px`;
    }
  }, [inputText]);

  // Clean up timer/recorder on unmount
  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (inputText.trim() && !isLoading && !isTranscribing) {
        onAnalyze();
      }
    }
  };

  const contexts: { id: CommunicativeContext; label: string; icon: React.ReactNode }[] = [
    { id: 'general', label: 'General / Neutro', icon: <Zap className="w-3.5 h-3.5" /> },
    { id: 'laboral', label: 'Laboral & Corporativo', icon: <Briefcase className="w-3.5 h-3.5" /> },
    { id: 'liderazgo', label: 'Liderazgo & Feedback', icon: <Users className="w-3.5 h-3.5" /> },
    { id: 'conflicto', label: 'Negociación / Conflicto', icon: <ShieldAlert className="w-3.5 h-3.5" /> },
    { id: 'personal', label: 'Personal / Pareja', icon: <HeartHandshake className="w-3.5 h-3.5" /> },
  ];

  // Helper to convert Blob to base64 string
  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        // Strip data:audio/*;base64, prefix
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  // Start voice input
  const startRecording = async () => {
    setVoiceError(null);

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];

      let mimeType = '';
      const candidateTypes = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
        'audio/aac',
        'audio/ogg',
        'audio/wav',
      ];

      for (const t of candidateTypes) {
        if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) {
          mimeType = t;
          break;
        }
      }

      let mediaRecorder: MediaRecorder;
      try {
        mediaRecorder = mimeType
          ? new MediaRecorder(stream, { mimeType })
          : new MediaRecorder(stream);
      } catch (e) {
        mediaRecorder = new MediaRecorder(stream);
      }

      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());

        const audioBlob = new Blob(audioChunksRef.current, {
          type: mediaRecorder.mimeType || 'audio/webm',
        });

        if (audioBlob.size > 1000) {
          await transcribeWithGemini(audioBlob, mediaRecorder.mimeType || 'audio/webm');
        }
      };

      mediaRecorder.start(250);
      setIsRecording(true);
      setRecordingSeconds(0);

      timerIntervalRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);

      if (SpeechRecognition) {
        try {
          const recognition = new SpeechRecognition();
          recognitionRef.current = recognition;
          recognition.lang = 'es-ES';
          recognition.continuous = true;
          recognition.interimResults = true;

          const baseInitialText = inputText ? inputText.trim() + ' ' : '';

          recognition.onresult = (event: any) => {
            let finalTranscript = '';
            for (let i = 0; i < event.results.length; i++) {
              finalTranscript += event.results[i][0].transcript;
            }
            if (finalTranscript) {
              setInputText(baseInitialText + finalTranscript);
            }
          };

          recognition.onerror = (e: any) => {
            console.warn('SpeechRecognition error (fallback to Gemini transcribe):', e);
          };

          recognition.start();
        } catch (e) {
          console.warn('Could not start Web Speech Recognition:', e);
        }
      }
    } catch (err: any) {
      console.error('Error al acceder al micrófono:', err);
      setVoiceError(
        'No se pudo acceder al micrófono. Por favor verifica los permisos del navegador.'
      );
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // ignore
      }
      recognitionRef.current = null;
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }

    setIsRecording(false);
  };

  const transcribeWithGemini = async (audioBlob: Blob, mimeType: string) => {
    setIsTranscribing(true);
    setVoiceError(null);

    try {
      const base64Audio = await blobToBase64(audioBlob);

      const response = await fetch('/api/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioData: base64Audio,
          mimeType,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error al transcribir el audio.');
      }

      if (data.text && data.text.trim()) {
        const cleanTranscription = data.text.trim();
        const currentText = inputText.trim();
        if (!currentText) {
          setInputText(cleanTranscription);
        } else if (!currentText.toLowerCase().includes(cleanTranscription.toLowerCase().substring(0, 15))) {
          setInputText(`${currentText} ${cleanTranscription}`);
        }
      }
    } catch (err: any) {
      console.error('Error en transcripción con Gemini:', err);
      if (!inputText.trim()) {
        setVoiceError(err?.message || 'Error al procesar la transcripción del audio.');
      }
    } finally {
      setIsTranscribing(false);
    }
  };

  const wordCount = inputText.trim() ? inputText.trim().split(/\s+/).length : 0;
  const charCount = inputText.length;

  const formatSeconds = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200/90 shadow-sm p-4 sm:p-6 transition-all focus-within:border-stone-400 focus-within:shadow-md">
      {/* Header with context bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-100">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
            Marco Comunicativo:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {contexts.map((c) => (
              <button
                key={c.id}
                onClick={() => setContext(c.id)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                  context === c.id
                    ? 'bg-stone-900 text-amber-300 shadow-xs'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200/70 hover:text-stone-900'
                }`}
              >
                {c.icon}
                <span>{c.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Clear button if text exists */}
        {inputText && (
          <button
            onClick={() => {
              setInputText('');
              setVoiceError(null);
            }}
            className="self-end sm:self-auto inline-flex items-center gap-1 text-xs text-stone-400 hover:text-stone-700 transition-colors"
            title="Limpiar texto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Borrar</span>
          </button>
        )}
      </div>

      {/* Voice input banner when active or transcribing */}
      {(isRecording || isTranscribing) && (
        <div className="mt-3 p-3 rounded-xl bg-amber-50/80 border border-amber-200 flex items-center justify-between animate-in fade-in duration-200">
          <div className="flex items-center gap-2.5">
            {isRecording ? (
              <div className="relative flex items-center justify-center">
                <span className="w-3 h-3 rounded-full bg-rose-500 animate-ping absolute" />
                <span className="w-3 h-3 rounded-full bg-rose-600 relative" />
              </div>
            ) : (
              <Loader2 className="w-4 h-4 text-amber-700 animate-spin" />
            )}

            <div className="text-xs text-stone-800">
              {isRecording ? (
                <>
                  <span className="font-semibold text-rose-700">Grabando tu voz...</span>{' '}
                  <span className="text-stone-500">({formatSeconds(recordingSeconds)})</span> Habla
                  con claridad.
                </>
              ) : (
                <>
                  <span className="font-semibold text-amber-800">Transcribiendo audio...</span>{' '}
                  <span className="text-stone-500">Gemini está procesando tus palabras.</span>
                </>
              )}
            </div>
          </div>

          {isRecording && (
            <button
              onClick={stopRecording}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-xs transition-colors"
            >
              <Square className="w-3 h-3 fill-current" />
              <span>Detener</span>
            </button>
          )}
        </div>
      )}

      {/* Voice error banner if any */}
      {voiceError && (
        <div className="mt-3 p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between">
          <span>{voiceError}</span>
          <button
            onClick={() => setVoiceError(null)}
            className="text-stone-400 hover:text-stone-700 text-xs font-bold ml-2"
          >
            ×
          </button>
        </div>
      )}

      {/* Textarea */}
      <div className="mt-4 relative">
        <textarea
          ref={textareaRef}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Escribe, dicta por voz o pega aquí el enunciado que deseas evaluar... (ej: «Siempre haces lo mismo y nunca me avisas con tiempo» o un correo tenso)"
          className="w-full min-h-[140px] max-h-[360px] bg-transparent resize-none focus:outline-hidden text-stone-900 placeholder:text-stone-400 text-base sm:text-lg leading-relaxed font-sans pr-10"
        />
      </div>

      {/* Footer Actions */}
      <div className="mt-4 pt-3 border-t border-stone-100 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-xs text-stone-400 w-full sm:w-auto justify-between sm:justify-start">
          <span>
            {wordCount} {wordCount === 1 ? 'palabra' : 'palabras'} · {charCount} caracteres
          </span>
          <span className="hidden md:inline text-stone-400">
            Presiona <kbd className="px-1.5 py-0.5 rounded bg-stone-100 border border-stone-200 text-[10px] font-mono text-stone-600">⌘+Enter</kbd> para evaluar
          </span>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* Voice Input Button */}
          <button
            type="button"
            onClick={isRecording ? stopRecording : startRecording}
            disabled={isLoading || isTranscribing}
            className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl font-semibold text-xs transition-all border ${
              isRecording
                ? 'bg-rose-50 text-rose-700 border-rose-300 ring-2 ring-rose-200 animate-pulse'
                : isTranscribing
                ? 'bg-stone-100 text-stone-400 border-stone-200 cursor-not-allowed'
                : 'bg-stone-50 hover:bg-stone-100 text-stone-700 hover:text-stone-950 border-stone-200 hover:border-stone-300 shadow-2xs'
            }`}
            title={isRecording ? 'Detener grabación' : 'Dictar frase por voz'}
          >
            {isTranscribing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-stone-500" />
                <span>Transcribiendo...</span>
              </>
            ) : isRecording ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current text-rose-600" />
                <span className="font-bold">Detener voz ({formatSeconds(recordingSeconds)})</span>
              </>
            ) : (
              <>
                <Mic className="w-4 h-4 text-stone-600" />
                <span>Dictar por Voz</span>
              </>
            )}
          </button>

          {/* Evaluate Button */}
          <button
            onClick={onAnalyze}
            disabled={isLoading || isTranscribing || !inputText.trim()}
            className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm transition-all shadow-sm ${
              isLoading || isTranscribing || !inputText.trim()
                ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
                : 'bg-stone-900 hover:bg-stone-800 text-amber-300 hover:shadow-md active:scale-[0.99]'
            }`}
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-amber-300/30 border-t-amber-300 rounded-full animate-spin" />
                <span>Analizando discurso...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Evaluar Texto</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
