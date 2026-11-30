import { Check } from 'lucide-react';

interface Props {
  labels: string[];
  current: number; // 0-based active step; >= labels.length means done
}

export default function StepIndicator({ labels, current }: Props) {
  return (
    <div className="flex items-center gap-1">
      {labels.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <div key={label} className="flex flex-1 flex-col items-center gap-1">
            <div className="flex w-full items-center">
              <div
                className={`h-1 flex-1 rounded-full transition-colors ${
                  i === 0 ? 'bg-transparent' : done || active ? 'bg-emerald-500' : 'bg-navy-100'
                }`}
              />
              <div
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold transition-colors ${
                  done
                    ? 'bg-emerald-600 text-white'
                    : active
                      ? 'bg-navy-900 text-white ring-4 ring-navy-100'
                      : 'bg-navy-100 text-navy-400'
                }`}
              >
                {done ? <Check size={12} strokeWidth={3} /> : i + 1}
              </div>
              <div
                className={`h-1 flex-1 rounded-full transition-colors ${
                  i === labels.length - 1
                    ? 'bg-transparent'
                    : done
                      ? 'bg-emerald-500'
                      : 'bg-navy-100'
                }`}
              />
            </div>
            <span
              className={`text-[9px] font-semibold uppercase tracking-wide ${
                done || active ? 'text-navy-900' : 'text-navy-400'
              }`}
            >
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
