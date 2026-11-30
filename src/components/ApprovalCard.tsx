import { AlertTriangle, Check, PackageCheck, ShieldCheck, X } from 'lucide-react';
import type { PartialParse } from '../lib/types';

interface Props {
  parsed: PartialParse;
  title: string;
  codWarning: string;
  prepaidNote: string;
  approvalLabel: string;
  approved: boolean | null;
  onApprove: () => void;
  onReject: () => void;
}

const chip =
  'rounded-lg bg-navy-50 px-2.5 py-1 text-[11px] font-semibold text-navy-700';

export default function ApprovalCard({
  parsed,
  title,
  codWarning,
  prepaidNote,
  approvalLabel,
  approved,
  onApprove,
  onReject,
}: Props) {
  const isCod = parsed.paymentType === 'cod';

  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 shadow-sm">
      <div className="flex items-center gap-2">
        <AlertTriangle size={16} className="text-amber-600" />
        <h3 className="text-sm font-bold text-navy-900">{title}</h3>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-white p-3 text-sm">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-navy-400">Flat</p>
          <p className="font-bold text-navy-900">{parsed.flat}</p>
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-navy-400">Courier</p>
          <p className="font-bold text-navy-900">{parsed.courier}</p>
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-navy-400">Payment</p>
          <p className="font-bold text-navy-900">{isCod ? 'COD' : 'Prepaid'}</p>
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-navy-400">Amount</p>
          <p className="font-bold text-navy-900">
            {isCod && parsed.amount != null ? `₹${parsed.amount}` : '—'}
          </p>
        </div>
      </div>

      {isCod ? (
        <div className="mt-3">
          <p className="text-xs font-semibold text-amber-800">{codWarning}</p>
          <p className="mt-2 text-[10px] font-semibold uppercase tracking-wide text-navy-400">
            {approvalLabel}
          </p>
          <div className="mt-1.5 flex gap-2">
            <button
              onClick={onApprove}
              disabled={approved !== null}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-white transition-all active:scale-95 ${
                approved === true
                  ? 'bg-emerald-700'
                  : 'bg-emerald-600 hover:bg-emerald-700'
              } ${approved !== null && 'cursor-default opacity-80'}`}
            >
              <Check size={16} strokeWidth={2.5} />
              Approve
            </button>
            <button
              onClick={onReject}
              disabled={approved !== null}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-white transition-all active:scale-95 ${
                approved === false ? 'bg-red-700' : 'bg-red-500 hover:bg-red-600'
              } ${approved !== null && 'cursor-default opacity-80'}`}
            >
              <X size={16} strokeWidth={2.5} />
              Reject
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2.5">
          <ShieldCheck size={16} className="shrink-0 text-emerald-700" />
          <p className="text-xs font-semibold text-emerald-800">{prepaidNote}</p>
        </div>
      )}
    </div>
  );
}

export function PendingParcelRow({ id, flat, courier, payment }: { id: string; flat: string; courier: string; payment: string }) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-navy-100 bg-white px-3 py-2.5">
      <PackageCheck size={16} className="shrink-0 text-emerald-600" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-navy-900">
          {flat} · {courier}
        </p>
        <p className="text-[11px] text-navy-500">
          {payment} · {id}
        </p>
      </div>
    </div>
  );
}
