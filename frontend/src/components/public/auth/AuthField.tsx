import { InputHTMLAttributes, useState } from 'react';

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
};

export function AuthField({ label, hint, type = 'text', ...props }: Props) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const resolvedType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <label className="flex flex-col gap-2 text-sm font-semibold text-slate-900">
      {label}
      <div className="relative">
        <input
          type={resolvedType}
          className={`h-12 w-full rounded-xl border border-slate-200 px-4 text-base text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
            isPassword ? 'pr-16' : ''
          }`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            className="absolute inset-y-0 right-3 text-sm font-semibold text-slate-500 hover:text-slate-900"
            onClick={() => setShowPassword((prev) => !prev)}
          >
            {showPassword ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
      {hint && <span className="text-xs font-normal text-slate-500">{hint}</span>}
    </label>
  );
}
