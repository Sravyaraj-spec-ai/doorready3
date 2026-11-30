import { Building2, Languages, Mic, MicOff, Radio, RotateCcw, ShieldCheck, User } from 'lucide-react';
import { LANG_LABELS, t } from '../lib/i18n';
import type { Language, Role } from '../lib/types';

interface Props {
  language: Language;
  role: Role;
  onLanguageChange: (l: Language) => void;
  onRoleChange: (r: Role) => void;
  onReset: () => void;
}

export default function Header({ language, role, onLanguageChange, onRoleChange, onReset }: Props) {
  const S = t(language);
  const roleBtn = (r: Role, label: string, Icon: typeof ShieldCheck) => (
    <button
      key={r}
      onClick={() => onRoleChange(r)}
      className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
        role === r
          ? 'bg-navy-900 text-white shadow-sm'
          : 'bg-navy-50 text-navy-700 hover:bg-navy-100'
      }`}
    >
      <Icon size={13} strokeWidth={2.5} />
      {label}
    </button>
  );

  return (
    <header className="border-b border-navy-100 bg-white/90 backdrop-blur sticky top-0 z-30">
      <div className="mx-auto max-w-2xl px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-900">
              <Building2 size={18} className="text-emerald-400" strokeWidth={2.2} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-navy-900">DoorReady</h1>
                <span className="hidden items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700 sm:flex">
                  <Radio size={10} className="animate-pulse" />
                  {S.headerStatus}
                </span>
              </div>
              <p className="text-[11px] text-navy-500">{S.tagline}</p>
            </div>
          </div>
          <button
            onClick={onReset}
            title={S.reset}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-navy-400 transition-colors hover:bg-navy-50 hover:text-navy-700"
          >
            <RotateCcw size={15} />
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 rounded-full bg-navy-50 p-1">
            {roleBtn('guard', S.guard, ShieldCheck)}
            {roleBtn('resident', S.resident, User)}
          </div>
          <div className="flex items-center gap-1.5">
            <Languages size={15} className="text-navy-400" />
            <div className="flex overflow-hidden rounded-full border border-navy-200">
              {(['en', 'hi', 'te'] as Language[]).map((l, i) => (
                <button
                  key={l}
                  onClick={() => onLanguageChange(l)}
                  className={`px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    i > 0 ? 'border-l border-navy-200' : ''
                  } ${
                    language === l
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white text-navy-600 hover:bg-navy-50'
                  }`}
                >
                  {LANG_LABELS[l]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
