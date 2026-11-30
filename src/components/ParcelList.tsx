import { CheckCircle2, Clock, PackageOpen, XCircle } from 'lucide-react';
import type { Language, Parcel, ParcelStatus } from '../lib/types';
import { statusLabel, t } from '../lib/i18n';

interface Props {
  parcels: Parcel[];
  language: Language;
}

const statusStyle: Record<ParcelStatus, string> = {
  pending_approval: 'bg-amber-100 text-amber-800',
  approved: 'bg-blue-100 text-blue-800',
  received: 'bg-emerald-100 text-emerald-800',
  collected: 'bg-navy-100 text-navy-700',
  rejected: 'bg-red-100 text-red-700',
};

function statusIcon(s: ParcelStatus) {
  switch (s) {
    case 'pending_approval':
      return <Clock size={12} />;
    case 'approved':
      return <CheckCircle2 size={12} />;
    case 'received':
      return <PackageOpen size={12} />;
    case 'collected':
      return <CheckCircle2 size={12} />;
    case 'rejected':
      return <XCircle size={12} />;
  }
}

function payLabel(p: Parcel, lang: Language) {
  const S = t(lang);
  return p.paymentType === 'cod' ? `${S.COD} ₹${p.amount}` : S.PREPAID;
}

function fmt(iso: string, lang: Language) {
  return new Date(iso).toLocaleString(lang === 'en' ? 'en-IN' : lang === 'hi' ? 'hi-IN' : 'te-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function ParcelList({ parcels, language }: Props) {
  const S = t(language);
  return (
    <section>
      <h2 className="mb-2 text-sm font-bold text-navy-900">{S.historyTitle}</h2>
      {parcels.length === 0 ? (
        <p className="rounded-xl border border-dashed border-navy-200 p-4 text-center text-sm text-navy-400">
          {S.noParcels}
        </p>
      ) : (
        <ul className="space-y-2">
          {parcels.map((p) => (
            <li
              key={p.id}
              className="rounded-2xl border border-navy-100 bg-white p-3 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-navy-900">
                    {p.flat} · {p.courier}
                  </p>
                  <p className="mt-0.5 text-xs text-navy-500">
                    {payLabel(p, language)} · {p.id}
                  </p>
                </div>
                <span
                  className={`flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold ${statusStyle[p.status]}`}
                >
                  {statusIcon(p.status)}
                  {statusLabel(p.status, language)}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-navy-400">
                <span>
                  {S.arrived}: {fmt(p.arrivalTime, language)}
                </span>
                {p.receivedTime && (
                  <span>
                    {S.received}: {fmt(p.receivedTime, language)}
                  </span>
                )}
                {p.collectedTime && (
                  <span>
                    {S.collected}: {fmt(p.collectedTime, language)}
                  </span>
                )}
                {p.approvalStatus !== 'not_required' && p.approvalStatus !== 'pending' && (
                  <span className="font-semibold text-navy-500">
                    {S.approvalLog}: {p.approvalStatus === 'approved' ? S.approve : S.reject}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
