'use client';

import { useMemo, useState } from 'react';
import { Drawer } from '@/components/shared/Drawer';
import { Input } from '@/components/ui/input';
import { useProviderOptions } from '@/features/providers/hooks/useProviderOptions';
import { ProviderProfile } from '@/features/providers/types';

interface AssignProviderDrawerProps {
  open: boolean;
  onClose: () => void;
  jobReference: string;
  onAssign: (providerId: string) => Promise<void>;
  isSubmitting: boolean;
}

export function AssignProviderDrawer({ open, onClose, jobReference, onAssign, isSubmitting }: AssignProviderDrawerProps) {
  const [search, setSearch] = useState('');
  const { providers, status, error, refresh } = useProviderOptions(open);

  const filteredProviders = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return providers;
    return providers.filter((provider) => {
      const target = `${provider.displayName ?? ''} ${provider.companyName ?? ''} ${provider.basePostcode ?? ''}`.toLowerCase();
      return target.includes(term);
    });
  }, [providers, search]);

  const handleAssign = async (providerId: string) => {
    await onAssign(providerId);
    onClose();
  };

  const renderContent = () => {
    if (status === 'pending') {
      return <p className="text-sm text-slate-500">Loading providers…</p>;
    }
    if (error) {
      return (
        <div className="space-y-3 text-sm text-slate-600">
          <p className="text-rose-600">Unable to load providers: {error}</p>
          <button
            type="button"
            className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
            onClick={() => refresh()}
          >
            Retry
          </button>
        </div>
      );
    }
    if (filteredProviders.length === 0) {
      return <p className="text-sm text-slate-500">No providers match your search. Try adjusting the filters.</p>;
    }

    return (
      <ul className="space-y-3">
        {filteredProviders.map((provider) => (
          <ProviderRow key={provider.id} provider={provider} onAssign={handleAssign} isSubmitting={isSubmitting} />
        ))}
      </ul>
    );
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Assign provider"
      description={`Select a provider for job ${jobReference}`}
      width="lg"
    >
      <div className="space-y-4">
        <Input
          placeholder="Search by provider name, company, or postcode"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        {renderContent()}
      </div>
    </Drawer>
  );
}

function ProviderRow({
  provider,
  onAssign,
  isSubmitting,
}: {
  provider: ProviderProfile;
  onAssign: (providerId: string) => Promise<void>;
  isSubmitting: boolean;
}) {
  return (
    <li className="flex items-center justify-between rounded-2xl border border-slate-200 p-4">
      <div>
        <p className="text-sm font-semibold text-slate-900">{provider.displayName}</p>
        <p className="text-xs text-slate-500">{provider.companyName ?? 'Independent contractor'}</p>
        <p className="text-xs text-slate-500">Base: {provider.basePostcode ?? 'Not provided'}</p>
      </div>
      <button
        type="button"
        disabled={isSubmitting}
        onClick={() => onAssign(provider.id)}
        className="rounded-full bg-brand-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
      >
        Assign
      </button>
    </li>
  );
}
