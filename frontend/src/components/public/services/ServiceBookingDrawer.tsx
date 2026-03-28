'use client';

import { useEffect, useState } from 'react';
import { Drawer } from '@/components/shared/Drawer';
import { Input } from '@/components/ui/input';
import {
  ServiceBookingRequestPayload,
  ServiceBookingResponsePayload,
} from '@/data/public/services';

interface Props {
  open: boolean;
  onClose: () => void;
  defaultPostcode: string;
  serviceName: string;
  onSubmit: (payload: ServiceBookingRequestPayload) => Promise<ServiceBookingResponsePayload>;
  isSubmitting: boolean;
  success?: ServiceBookingResponsePayload | null;
  errorMessage?: string | null;
  onReset?: () => void;
}

type FormState = {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  postcode: string;
  addressLine: string;
  city: string;
  description: string;
};

const defaultState: FormState = {
  customerName: '',
  customerEmail: '',
  customerPhone: '',
  postcode: '',
  addressLine: '',
  city: '',
  description: '',
};

export function ServiceBookingDrawer({
  open,
  onClose,
  defaultPostcode,
  serviceName,
  onSubmit,
  isSubmitting,
  success,
  errorMessage,
  onReset,
}: Props) {
  const [formState, setFormState] = useState<FormState>({ ...defaultState });

  useEffect(() => {
    if (!open) return;
    setFormState({
      ...defaultState,
      postcode: defaultPostcode,
    });
    onReset?.();
  }, [open, defaultPostcode]);

  const handleChange = (field: keyof FormState, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await onSubmit({
        customerName: formState.customerName.trim(),
        customerEmail: formState.customerEmail.trim() || undefined,
        customerPhone: formState.customerPhone.trim() || undefined,
        postcode: formState.postcode.trim(),
        addressLine: formState.addressLine.trim(),
        city: formState.city.trim() || undefined,
        description: formState.description.trim() || undefined,
      });
    } catch {
      // error handled via errorMessage prop from mutation
    }
  };

  const disableActions = isSubmitting;

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={`Book ${serviceName}`}
      description="Share a few details and we’ll kick off your booking."
      width="lg"
    >
      {success ? (
        <div className="space-y-4">
          <p className="text-lg font-semibold text-slate-900">Thanks! We’re on it.</p>
          <p className="text-sm text-slate-600">{success.message}</p>
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-600">
            Booking reference:{' '}
            <span className="font-semibold text-slate-900">{success.jobId}</span>
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              className="flex-1 rounded-xl border border-slate-200 py-2 text-sm font-semibold text-slate-600"
              onClick={() => {
                onReset?.();
                setFormState({
                  ...defaultState,
                  postcode: defaultPostcode,
                });
              }}
            >
              Book another
            </button>
            <button
              type="button"
              className="flex-1 rounded-xl bg-brand-600 py-2 text-sm font-semibold text-white"
              onClick={onClose}
            >
              Done
            </button>
          </div>
        </div>
      ) : (
        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-slate-700">
            Your name
            <Input
              required
              className="mt-1"
              value={formState.customerName}
              onChange={(event) => handleChange('customerName', event.target.value)}
            />
          </label>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700">
              Email
              <Input
                type="email"
                className="mt-1"
                value={formState.customerEmail}
                onChange={(event) => handleChange('customerEmail', event.target.value)}
                placeholder="you@example.com"
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Phone
              <Input
                className="mt-1"
                value={formState.customerPhone}
                onChange={(event) => handleChange('customerPhone', event.target.value)}
                placeholder="+44 7123 456789"
              />
            </label>
          </div>
          <label className="block text-sm font-medium text-slate-700">
            Address line
            <Input
              required
              className="mt-1"
              value={formState.addressLine}
              onChange={(event) => handleChange('addressLine', event.target.value)}
              placeholder="123 High Street"
            />
          </label>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700">
              City
              <Input
                className="mt-1"
                value={formState.city}
                onChange={(event) => handleChange('city', event.target.value)}
                placeholder="London"
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Postcode
              <Input
                required
                className="mt-1 uppercase"
                value={formState.postcode}
                onChange={(event) => handleChange('postcode', event.target.value.toUpperCase())}
              />
            </label>
          </div>
          <label className="block text-sm font-medium text-slate-700">
            Notes (optional)
            <textarea
              rows={4}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              value={formState.description}
              onChange={(event) => handleChange('description', event.target.value)}
              placeholder="Tell us about the job, access details, or timing preferences."
            />
          </label>
          {errorMessage && <p className="text-sm font-medium text-rose-600">{errorMessage}</p>}
          <button
            type="submit"
            disabled={
              disableActions ||
              !formState.customerName.trim() ||
              !formState.postcode.trim() ||
              !formState.addressLine.trim()
            }
            className="w-full rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white disabled:opacity-60"
          >
            {isSubmitting ? 'Sending request...' : 'Submit booking request'}
          </button>
        </form>
      )}
    </Drawer>
  );
}
