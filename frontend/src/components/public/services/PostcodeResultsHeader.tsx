'use client';

import { FormEvent, useEffect, useState } from 'react';
import { Input } from '@/components/ui/input';

type Props = {
  postcode: string;
  isLoading?: boolean;
  onSubmit: (postcode: string) => void;
};

export function PostcodeResultsHeader({ postcode, isLoading, onSubmit }: Props) {
  const [value, setValue] = useState(postcode);

  useEffect(() => {
    setValue(postcode);
  }, [postcode]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!value.trim() || value.trim() === postcode) return;
    onSubmit(value);
  }

  return (
    <div className="rounded-3xl bg-white p-8 shadow-card">
      <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">
        Coverage available
      </p>
      <h1 className="mt-2 text-4xl font-semibold text-slate-900">
        Services available near <span className="text-brand-600">{postcode}</span>
      </h1>
      <p className="mt-3 text-base text-slate-600">
        Update your postcode to see real-time availability, pricing, and booking modes near you.
      </p>
      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3 md:flex-row">
        <Input
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Enter another postcode"
          aria-label="Change postcode"
        />
        <button
          type="submit"
          disabled={isLoading}
          className="rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-brand-500/30 hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? 'Checking...' : 'Update postcode'}
        </button>
      </form>
    </div>
  );
}
