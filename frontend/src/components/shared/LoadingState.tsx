export function LoadingState({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-6 shadow-card">
      <span className="h-3 w-3 animate-ping rounded-full bg-brand-500" />
      <span className="text-sm text-slate-500">{label}</span>
    </div>
  );
}
