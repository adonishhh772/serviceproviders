import { Provider } from '@/features/providers/types';

export const providersMockData: Provider[] = [
  {
    id: 'prov-001',
    name: 'Jordan Lee Services',
    trade: 'Plumbing',
    type: 'Sole Provider',
    onboarding: 'Verified',
    status: 'Active',
    active: true,
    joined: 'Mar 2023',
    rating: '4.9',
    jobsCompleted: 342,
    profile: {
      email: 'jordan.lee@email.com',
      phone: '+44 7700 900111',
      address: '15 Maple Street, London',
    },
    services: [
      { id: 'svc-1', name: 'Emergency Plumbing', rate: 'GBP 85/hr', bookingMode: 'Instant Book' },
      { id: 'svc-2', name: 'Bathroom Install', rate: 'GBP 120/hr', bookingMode: 'Quote Required' },
    ],
    serviceArea: 'London (25km radius)',
    availability: [
      { day: 'Mon-Fri', value: '08:00 - 18:00' },
      { day: 'Sat', value: '09:00 - 14:00' },
      { day: 'Sun', value: 'Emergency on-call' },
    ],
    verifications: [
      { label: 'ID Verification', status: 'Verified' },
      { label: 'Gas Safe Certificate', status: 'Verified' },
      { label: 'Public Liability Insurance', status: 'Expires 31 Dec 2024' },
    ],
    recentActivity: [
      { id: '1', title: 'Job completed', timestamp: 'Today 11:15', description: '#JB-1024', status: 'completed' },
      { id: '2', title: 'Quote submitted', timestamp: 'Today 09:45', description: '#QT-2042', status: 'completed' },
      { id: '3', title: 'Customer review', timestamp: 'Yesterday', description: '5-star rating', status: 'current' },
    ],
  },
  {
    id: 'prov-002',
    name: 'Elite Heating Co',
    trade: 'Heating',
    type: 'Company',
    onboarding: 'Pending',
    status: 'Paused',
    active: false,
    joined: 'Jan 2024',
    rating: '4.7',
    jobsCompleted: 78,
    profile: {
      email: 'ops@eliteheating.com',
      phone: '+44 7700 900222',
      address: '78 Elm Road, London',
    },
    services: [
      { id: 'svc-3', name: 'Boiler Install', rate: 'GBP 150/hr', bookingMode: 'Quote Required' },
      { id: 'svc-4', name: 'Maintenance Plan', rate: 'GBP 70/hr', bookingMode: 'Instant Book' },
    ],
    serviceArea: 'London & Home Counties',
    availability: [
      { day: 'Mon-Fri', value: '07:00 - 17:00' },
      { day: 'Sat', value: '08:00 - 13:00' },
    ],
    verifications: [
      { label: 'Insurance', status: 'Pending renewal' },
      { label: 'Company Registration', status: 'Verified' },
    ],
    recentActivity: [
      { id: '1', title: 'Onboarding review', timestamp: 'Today 08:00', description: 'Docs pending', status: 'current' },
      { id: '2', title: 'Job paused', timestamp: 'Yesterday', description: '#JB-1026', status: 'completed' },
    ],
  },
  {
    id: 'prov-003',
    name: 'North Plumbing Ltd',
    trade: 'Plumbing',
    type: 'Company',
    onboarding: 'Action Required',
    status: 'Suspended',
    active: false,
    joined: 'Oct 2022',
    rating: '4.5',
    jobsCompleted: 189,
    profile: {
      email: 'support@northplumbing.co.uk',
      phone: '+44 7700 900333',
      address: '12 Kingfisher Way, Manchester',
    },
    services: [
      { id: 'svc-5', name: 'Pipe Replacement', rate: 'GBP 95/hr', bookingMode: 'Instant Book' },
    ],
    serviceArea: 'Manchester + 20km',
    availability: [
      { day: 'Mon-Fri', value: '09:00 - 17:00' },
    ],
    verifications: [
      { label: 'Insurance', status: 'Expired' },
      { label: 'DBS', status: 'Pending' },
    ],
    recentActivity: [
      { id: '1', title: 'Account suspended', timestamp: 'Mar 10', description: 'Insurance expired', status: 'completed' },
    ],
  },
];
