export type TimelineEvent = {
  id: string;
  title: string;
  timestamp: string;
  description?: string;
  status?: 'completed' | 'current' | 'pending';
};
