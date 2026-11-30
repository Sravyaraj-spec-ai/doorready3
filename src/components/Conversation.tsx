import { Bot, Check, User, X } from 'lucide-react';

interface Msg {
  id: string;
  role: 'assistant' | 'user' | 'system';
  text: string;
  time: string;
}

interface Props {
  messages: Msg[];
  liveTranscript: string;
  listening: boolean;
  confirmYesLabel: string;
  confirmNoLabel: string;
  showConfirmButtons: boolean;
  onConfirm: (yes: boolean) => void;
  strings: {
    guard: string;
    resident: string;
  };
}

function timeStr(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function Conversation({
  messages,
  liveTranscript,
  listening,
  confirmYesLabel,
  confirmNoLabel,
  showConfirmButtons,
  onConfirm,
  strings,
}: Props) {
  return (
    <div className="flex flex-col gap-2.5">
      {messages.map((m) => {
        if (m.role === 'system') {
          return (
            <div key={m.id} className="flex justify-center">
              <span className="rounded-full bg-navy-50 px-3 py-1 text-[11px] font-medium text-navy-500">
                {m.text}
              </span>
            </div>
          );
        }
        const isAssistant = m.role === 'assistant';
        return (
          <div key={m.id} className={`flex gap-2 ${isAssistant ? '' : 'flex-row-reverse'}`}>
            <div
              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                isAssistant ? 'bg-navy-900' : 'bg-emerald-600'
              }`}
            >
              {isAssistant ? (
                <Bot size={13} className="text-white" />
              ) : (
                <User size={13} className="text-white" />
              )}
            </div>
            <div className={`max-w-[80%] ${isAssistant ? '' : 'items-end'}`}>
              <div
                className={`rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                  isAssistant
                    ? 'rounded-tl-md bg-navy-50 text-navy-900'
                    : 'rounded-tr-md bg-emerald-600 text-white'
                }`}
              >
                {m.text}
              </div>
              <p className={`mt-0.5 text-[10px] text-navy-400 ${isAssistant ? '' : 'text-right'}`}>
                {timeStr(m.time)}
              </p>
            </div>
          </div>
        );
      })}

      {showConfirmButtons && (
        <div className="mt-1 flex gap-2 pl-9">
          <button
            onClick={() => onConfirm(true)}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-emerald-700 active:scale-95"
          >
            <Check size={15} strokeWidth={2.5} />
            {confirmYesLabel}
          </button>
          <button
            onClick={() => onConfirm(false)}
            className="flex items-center gap-1.5 rounded-xl border border-navy-200 bg-white px-4 py-2 text-sm font-semibold text-navy-700 transition-all hover:bg-navy-50 active:scale-95"
          >
            <X size={15} strokeWidth={2.5} />
            {confirmNoLabel}
          </button>
        </div>
      )}

      {listening && liveTranscript && (
        <div className="flex justify-end">
          <div className="max-w-[80%] rounded-2xl rounded-tr-md border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm italic text-emerald-900">
            {liveTranscript}
            <span className="ml-1 inline-block h-3.5 w-0.5 animate-pulse bg-emerald-600 align-middle" />
          </div>
        </div>
      )}
    </div>
  );
}
