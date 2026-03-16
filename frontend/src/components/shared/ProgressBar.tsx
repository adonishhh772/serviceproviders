interface Props {
  value: number;
}

export function ProgressBar({ value }: Props) {
  return (
    <div className="h-2 w-full rounded-full bg-slate-100">
      <div
        className="h-full rounded-full bg-brand-500 transition-all"
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}
