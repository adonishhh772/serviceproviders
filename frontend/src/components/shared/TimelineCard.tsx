import { TimelineEvent } from '@/types/timeline';

interface TimelineCardProps {
  title?: string;
  events: TimelineEvent[];
}

const indicatorTone: Record<NonNullable<TimelineEvent['status']>, string> = {
  completed: 'bg-emerald-500',
  current: 'bg-brand-500',
  pending: 'bg-slate-300',
};

export function TimelineCard({ title, events }: TimelineCardProps) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-card">
      {title && <p className="mb-4 text-sm font-semibold text-slate-800">{title}</p>}
      <ol className="space-y-4">
        {events.map((event, idx) => (
          <li key={event.id} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={`h-3 w-3 rounded-full ${
                  event.status ? indicatorTone[event.status] : 'bg-slate-300'
                }`}
              />
              {idx < events.length - 1 && <span className="mt-1 h-full w-px bg-slate-200" />}
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">{event.title}</p>
              {event.description && <p className="text-xs text-slate-500">{event.description}</p>}
              <p className="text-xs text-slate-400">{event.timestamp}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
