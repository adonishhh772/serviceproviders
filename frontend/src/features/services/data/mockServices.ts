import { Service } from '@/features/services/types';

export const servicesMockData: Service[] = [
  {
    id: 'svc-1',
    name: 'Emergency Plumbing',
    category: 'Plumbing',
    bookingMode: 'Instant Book',
    pricingMode: 'Hourly',
    duration: '2 hours',
    status: 'Active',
    lastUpdated: 'Today',
  },
  {
    id: 'svc-2',
    name: 'Bathroom Installation',
    category: 'Plumbing',
    bookingMode: 'Quote Required',
    pricingMode: 'Fixed + Materials',
    duration: '5 hours',
    status: 'Active',
    lastUpdated: 'Mar 10',
  },
  {
    id: 'svc-3',
    name: 'Kitchen Rewiring',
    category: 'Electrical',
    bookingMode: 'Quote Required',
    pricingMode: 'Project',
    duration: '1 day',
    status: 'Active',
    lastUpdated: 'Mar 8',
  },
  {
    id: 'svc-4',
    name: 'Maintenance Plan',
    category: 'Heating',
    bookingMode: 'Instant Book',
    pricingMode: 'Subscription',
    duration: '1 hour',
    status: 'Inactive',
    lastUpdated: 'Mar 1',
  },
];
