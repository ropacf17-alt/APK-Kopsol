import React from 'react';

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '' }) => {
  let badgeStyle = 'bg-slate-100 text-slate-700 border-slate-200';

  const normalized = (status || '').toLowerCase();

  if (
    normalized.includes('disetujui') ||
    normalized.includes('hadir') ||
    normalized.includes('tepat waktu') ||
    normalized.includes('dibayar') ||
    normalized.includes('normal') ||
    normalized.includes('aktif')
  ) {
    badgeStyle = 'bg-emerald-50 text-emerald-700 border-emerald-200';
  } else if (
    normalized.includes('menunggu') ||
    normalized.includes('diproses') ||
    normalized.includes('draft') ||
    normalized.includes('lembur')
  ) {
    badgeStyle = 'bg-amber-50 text-amber-700 border-amber-200';
  } else if (
    normalized.includes('terlambat') ||
    normalized.includes('pulang cepat') ||
    normalized.includes('sakit')
  ) {
    badgeStyle = 'bg-orange-50 text-orange-700 border-orange-200';
  } else if (
    normalized.includes('ditolak') ||
    normalized.includes('dibatalkan') ||
    normalized.includes('nonaktif') ||
    normalized.includes('resign') ||
    normalized.includes('tidak hadir')
  ) {
    badgeStyle = 'bg-rose-50 text-rose-700 border-rose-200';
  } else if (normalized.includes('cuti') || normalized.includes('izin') || normalized.includes('dinas')) {
    badgeStyle = 'bg-sky-50 text-sky-700 border-sky-200';
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${badgeStyle} ${className}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 opacity-75"></span>
      {status}
    </span>
  );
};
