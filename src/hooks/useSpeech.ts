import { useCallback, useEffect, useRef, useState } from 'react';
import { SPEECH_LOCALES } from '../lib/i18n';
import type { Language } from '../lib/types';

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ 0: { transcript: string }; isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

function getRecognition(lang: string): SpeechRecognitionLike | null {
  const w = window as unknown as Record<string, unknown>;
  const Ctor = (w.SpeechRecognition || w.webkitSpeechRecognition) as
    | (new () => SpeechRecognitionLike)
    | undefined;
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.lang = lang;
  rec.continuous = false;
  rec.interimResults = true;
  rec.maxAlternatives = 1;
  return rec;
}

interface UseSpeechArgs {
  language: Language;
  onFinalTranscript: (text: string) => void;
}

export function useSpeech({ language, onFinalTranscript }: UseSpeechArgs) {
  const [supported, setSupported] = useState(true);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const finalCbRef = useRef(onFinalTranscript);
  finalCbRef.current = onFinalTranscript;

  useEffect(() => {
    const w = window as unknown as Record<string, unknown>;
    const has = Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
    setSupported(has);
  }, []);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
    setListening(false);
  }, []);

  const start = useCallback(() => {
    setError(null);
    const rec = getRecognition(SPEECH_LOCALES[language]);
    if (!rec) {
      setSupported(false);
      return;
    }
    recognitionRef.current = rec;
    setTranscript('');
    let finalSent = false;
    let lastTranscript = '';
    rec.onresult = (e) => {
      let interim = '';
      let final = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) final += r[0].transcript;
        else interim += r[0].transcript;
      }
      if (final) {
        finalSent = true;
        lastTranscript = final;
        setTranscript(final);
        finalCbRef.current(final);
      } else if (interim) {
        lastTranscript = interim;
        setTranscript(interim);
      }
    };
    rec.onerror = (e) => {
      console.error('[DoorReady] speech recognition error:', e.error);
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        setError('denied');
      } else if (e.error === 'no-speech' || e.error === 'aborted') {
        setError('unclear');
      } else {
        setError('unclear');
      }
      setListening(false);
    };
    rec.onend = () => {
      setListening(false);
      // Short utterances (e.g. just "COD") sometimes end before the engine
      // marks a result final. Use the last interim transcript instead of
      // silently dropping the speech.
      if (!finalSent && lastTranscript.trim()) {
        finalSent = true;
        finalCbRef.current(lastTranscript.trim());
      }
    };
    try {
      rec.start();
      setListening(true);
    } catch {
      setError('unclear');
      setListening(false);
    }
  }, [language]);

  return { supported, listening, transcript, error, start, stop, setTranscript };
}

export function speak(text: string, language: Language, enabled: boolean = true) {
  if (!enabled || typeof window === 'undefined' || !window.speechSynthesis) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const locale = SPEECH_LOCALES[language];
    utter.lang = locale;
    const voices = window.speechSynthesis.getVoices();
    const match =
      voices.find((v) => v.lang === locale) ||
      voices.find((v) => v.lang.startsWith(locale.split('-')[0]));
    if (match) utter.voice = match;
    utter.rate = 1;
    window.speechSynthesis.speak(utter);
  } catch {
    // Speech synthesis is best-effort
  }
}
