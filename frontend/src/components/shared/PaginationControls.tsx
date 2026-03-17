'use client';

interface PaginationControlsProps {
  page: number;
  totalPages: number;
  isDisabled?: boolean;
  onPageChange: (page: number) => void;
}

export function PaginationControls({ page, totalPages, isDisabled, onPageChange }: PaginationControlsProps) {
  const handlePrev = () => {
    if (page <= 1) return;
    onPageChange(page - 1);
  };

  const handleNext = () => {
    if (page >= totalPages) return;
    onPageChange(page + 1);
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white px-4 py-3 text-sm text-slate-700 shadow-card">
      <p>
        Page <span className="font-semibold text-slate-900">{Math.min(page, totalPages || 1)}</span> of{' '}
        <span className="font-semibold text-slate-900">{Math.max(totalPages, 1)}</span>
      </p>
      <div className="flex gap-2">
        <button
          onClick={handlePrev}
          disabled={isDisabled || page <= 1}
          className="rounded-xl border border-slate-200 px-4 py-2 font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Previous
        </button>
        <button
          onClick={handleNext}
          disabled={isDisabled || page >= totalPages}
          className="rounded-xl border border-slate-200 px-4 py-2 font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  );
}
