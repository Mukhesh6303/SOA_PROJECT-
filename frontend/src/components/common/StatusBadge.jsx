import React from 'react';

export const StatusBadge = ({ status }) => {
  if (!status) return null;

  const s = String(status).toUpperCase();

  let styles = 'bg-slate-800 text-slate-300 border-slate-700';

  if (['COMPLETED', 'PAID', 'APPROVED', 'AVAILABLE'].includes(s)) {
    styles = 'bg-emerald-950/80 text-emerald-400 border-emerald-800/60';
  } else if (['IN_PROGRESS', 'BOOKED', 'CONFIRMED'].includes(s)) {
    styles = 'bg-blue-950/80 text-blue-400 border-blue-800/60';
  } else if (['PENDING', 'PENDING_APPROVAL'].includes(s)) {
    styles = 'bg-amber-950/80 text-amber-400 border-amber-800/60';
  } else if (['CANCELLED', 'REJECTED', 'BLOCKED', 'MAINTENANCE'].includes(s)) {
    styles = 'bg-rose-950/80 text-rose-400 border-rose-800/60';
  }

  const label = s.replace(/_/g, ' ');

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide border shadow-sm ${styles}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 opacity-80"></span>
      {label}
    </span>
  );
};

export default StatusBadge;
