'use client';

import { FormEvent, useState } from 'react';
import { Loader2, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { usePostcodeSearch } from '@/hooks/usePostcodeSearch';

export function PostcodeSearchForm() {
  const [postcode, setPostcode] = useState('');
  const router = useRouter();
  const { mutateAsync, data, isPending, isSuccess } = usePostcodeSearch();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!postcode.trim()) return;
    const result = await mutateAsync({ postcode });
    if (result) {
      const targetPostcode = result.postcode || postcode.trim().toUpperCase();
      router.push(`/services?postcode=${encodeURIComponent(targetPostcode)}`);
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl rounded-[2rem] bg-white p-6 shadow-card">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 md:flex-row md:items-center">
        <Input
          value={postcode}
          onChange={(event) => setPostcode(event.target.value)}
          placeholder="Enter your postcode (e.g. SW1A 1AA)"
          aria-label="Enter your postcode to find nearby services"
        />
        <Button
          type="submit"
          size="lg"
          disabled={isPending}
          aria-label={isPending ? 'Searching providers' : 'Search availability'}
          className="w-full md:w-14 md:p-0"
        >
          {isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Search className="h-5 w-5" />}
        </Button>
      </form>
      {isSuccess && data && (
        <p className="mt-4 text-sm text-slate-500">
          {data.message} Redirecting you to local services…
        </p>
      )}
    </div>
  );
}
