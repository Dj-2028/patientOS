'use client';

export default function ActionButtons({ onApprove, onDiscard, isApproved, disabled }) {
  return (
    <section className="flex flex-col space-y-2 pt-2">
      <button
        onClick={onApprove}
        disabled={disabled || isApproved}
        className={`w-full h-12 rounded-xl font-bold text-xs transition-all shadow-sm flex items-center justify-center space-x-2 text-white active:scale-98 ${
          isApproved
            ? 'bg-emerald-700 cursor-default'
            : 'bg-emerald-600 hover:bg-emerald-700'
        }`}
      >
        <span className="material-symbols-outlined">check_circle</span>
        <span>
          {isApproved ? 'Approved & Saved to Timeline' : 'Approve & Save to Health Timeline'}
        </span>
      </button>

      <button
        onClick={onDiscard}
        disabled={disabled}
        className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 h-10 rounded-xl font-semibold text-xs transition-colors flex items-center justify-center space-x-1"
      >
        <span className="material-symbols-outlined text-sm">delete</span>
        <span>Discard Draft</span>
      </button>
    </section>
  );
}
