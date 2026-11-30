import { Mic, MicOff, Send } from 'lucide-react';
import { useState } from 'react';

interface Props {
  listening: boolean;
  supported: boolean;
  hint: string;
  listeningHint: string;
  demoPlaceholder: string;
  sendLabel: string;
  error: string | null;
  onStart: () => void;
  onStop: () => void;
  onDemoSubmit: (text: string) => void;
}

export default function MicButton({
  listening,
  supported,
  hint,
  listeningHint,
  demoPlaceholder,
  sendLabel,
  error,
  onStart,
  onStop,
  onDemoSubmit,
}: Props) {
  const [demoText, setDemoText] = useState('');

  const submit = () => {
    const v = demoText.trim();
    if (!v) return;
    onDemoSubmit(v);
    setDemoText('');
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        onClick={listening ? onStop : onStart}
        aria-label={listening ? 'Stop listening' : 'Start listening'}
        className={`relative flex h-20 w-20 items-center justify-center rounded-full text-white shadow-lg transition-all duration-200 active:scale-95 ${
          listening
            ? 'bg-red-500 shadow-red-200'
            : 'bg-emerald-600 shadow-emerald-200 hover:bg-emerald-700'
        } ${!supported && 'grayscale'}`}
      >
        {listening && (
          <span className="absolute inset-0 animate-ping rounded-full bg-red-400/40" />
        )}
        {supported ? <Mic size={30} strokeWidth={2.2} /> : <MicOff size={30} strokeWidth={2.2} />}
      </button>
      <p className={`text-xs font-medium ${listening ? 'text-red-600' : 'text-navy-500'}`}>
        {listening ? listeningHint : hint}
      </p>
      {error && (
        <p className="max-w-xs rounded-lg bg-red-50 px-3 py-2 text-center text-xs font-medium text-red-700">
          {error}
        </p>
      )}
      <div className="flex w-full items-center gap-2">
        <input
          value={demoText}
          onChange={(e) => setDemoText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          placeholder={demoPlaceholder}
          className="h-10 min-w-0 flex-1 rounded-xl border border-navy-200 bg-white px-3 text-sm text-navy-900 placeholder:text-navy-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
        />
        <button
          onClick={submit}
          className="flex h-10 items-center gap-1.5 rounded-xl bg-navy-900 px-3.5 text-sm font-semibold text-white transition-colors hover:bg-navy-800 active:scale-95"
        >
          <Send size={14} />
          {sendLabel}
        </button>
      </div>
    </div>
  );
}
