'use client';

import { useEffect, useState } from 'react';
import { Drawer } from '@/components/shared/Drawer';
import { jobStatusMeta, JobStatusCode } from '@/features/jobs/types';

interface UpdateJobStatusDrawerProps {
  open: boolean;
  onClose: () => void;
  currentStatus: JobStatusCode;
  onSubmit: (payload: { status: JobStatusCode; note?: string }) => Promise<void>;
  isSubmitting: boolean;
}

export function UpdateJobStatusDrawer({
  open,
  onClose,
  currentStatus,
  onSubmit,
  isSubmitting,
}: UpdateJobStatusDrawerProps) {
  const [status, setStatus] = useState<JobStatusCode>(currentStatus);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (open) {
      setStatus(currentStatus);
      setNote('');
    }
  }, [open, currentStatus]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    await onSubmit({ status, note: note.trim() || undefined });
    onClose();
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Update job status"
      description="Move the job to the next stage and optionally leave an internal note."
      width="md"
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="block text-sm font-medium text-slate-700">
          Status
          <select
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            value={status}
            onChange={(event) => setStatus(event.target.value as JobStatusCode)}
          >
            {Object.entries(jobStatusMeta).map(([value, meta]) => (
              <option key={value} value={value}>
                {meta.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Note (optional)
          <textarea
            rows={3}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Leave context for teammates or providers"
          />
        </label>
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            className="flex-1 rounded-xl border border-slate-200 py-2 text-sm font-semibold text-slate-600"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 rounded-xl bg-brand-600 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {isSubmitting ? 'Updating…' : 'Update status'}
          </button>
        </div>
      </form>
    </Drawer>
  );
}
