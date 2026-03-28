import { LucideIcon, Mail, MessageCircle, PhoneCall } from 'lucide-react';

export type SupportHeroCopy = {
  eyebrow: string;
  title: string;
  description: string;
  stats: { label: string; value: string }[];
  ctas: { label: string; href: string; variant: 'primary' | 'secondary' }[];
};

export type QuickAction = {
  id: string;
  title: string;
  description: string;
  href: string;
  actionLabel: string;
};

export type SupportChannel = {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  availability: string;
  actionLabel: string;
  actionHref: string;
  footnote?: string;
};

export type HelpTopic = {
  id: string;
  title: string;
  description: string;
  links: { label: string; href: string }[];
};

export type SupportFaq = {
  id: string;
  question: string;
  answer: string;
};

export const supportHeroCopy: SupportHeroCopy = {
  eyebrow: 'Help centre',
  title: 'Support that follows every booking from quote to completion',
  description:
    'Our UK-based concierge team monitors each job, helps you prepare, and coordinates with your professional if something changes.',
  stats: [
    { label: 'Live chat response', value: '< 5 mins' },
    { label: 'Emergency line', value: '24/7 coverage' },
  ],
  ctas: [
    { label: 'Start live chat', href: '/account', variant: 'primary' },
    { label: 'Email support', href: 'mailto:support@servicehub.uk', variant: 'secondary' },
  ],
};

export const quickActions: QuickAction[] = [
  {
    id: 'bookings',
    title: 'Track or edit my booking',
    description: 'View arrival windows, reschedule, leave entry instructions, or upload supporting photos.',
    href: '/account/bookings',
    actionLabel: 'Go to bookings',
  },
  {
    id: 'details',
    title: 'Update contact & billing info',
    description: 'Change your phone number, saved addresses, payment method, and communication preferences.',
    href: '/account/settings',
    actionLabel: 'Open settings',
  },
  {
    id: 'services',
    title: 'Book another service',
    description: 'Need an urgent clean or repair? Browse vetted professionals ready to help in your postcode.',
    href: '/services',
    actionLabel: 'Browse services',
  },
];

export const supportChannels: SupportChannel[] = [
  {
    id: 'chat',
    title: 'Live concierge chat',
    description: 'Chat with a real person seven days a week. Perfect for quick updates, ETA checks, or sharing job photos.',
    icon: MessageCircle,
    availability: 'Daily 7am – 10pm',
    actionLabel: 'Open chat via your account',
    actionHref: '/account',
    footnote: 'Sign in required to verify your booking.',
  },
  {
    id: 'email',
    title: 'Email support',
    description: 'Send longer questions, insurance documents, or quotes you would like us to review. We reply within an hour.',
    icon: Mail,
    availability: 'Replies within 1 hour (7am – 8pm)',
    actionLabel: 'support@servicehub.uk',
    actionHref: 'mailto:support@servicehub.uk',
  },
  {
    id: 'emergency',
    title: '24/7 emergency line',
    description: 'Call immediately if you need urgent help with gas leaks, flooding, power loss, or on-site safety concerns.',
    icon: PhoneCall,
    availability: 'Always on · < 60s pickup',
    actionLabel: '0800 111 222',
    actionHref: 'tel:+44800111222',
    footnote: 'For emergencies only. Non-urgent calls will be transferred to the chat team.',
  },
];

export const helpTopics: HelpTopic[] = [
  {
    id: 'availability',
    title: 'Bookings & availability',
    description: 'Get help with rescheduling, letting your professional in, or confirming coverage in a new area.',
    links: [
      { label: 'Manage upcoming bookings', href: '/account/bookings' },
      { label: 'Search by postcode', href: '/services' },
    ],
  },
  {
    id: 'payments',
    title: 'Billing & payments',
    description: 'Receipts, payment retries, changing cards, and deposits for larger works.',
    links: [
      { label: 'Update payment method', href: '/account/settings' },
      { label: 'billing@servicehub.uk', href: 'mailto:billing@servicehub.uk' },
    ],
  },
  {
    id: 'safety',
    title: 'Safety & quality',
    description: 'Report an incident, raise a concern about a professional, or request proof of insurance.',
    links: [
      { label: 'safety@servicehub.uk', href: 'mailto:safety@servicehub.uk' },
      { label: 'quality@servicehub.uk', href: 'mailto:quality@servicehub.uk' },
    ],
  },
];

export const supportFaqs: SupportFaq[] = [
  {
    id: 'chat',
    question: 'How do I reach the live chat team?',
    answer:
      'Sign in to your ServiceHub account and select any active booking. The chat button appears at the bottom of the timeline so we can keep your conversation linked to the right job.',
  },
  {
    id: 'updates',
    question: 'What information should I share before a visit?',
    answer:
      'Use the bookings area to add door codes, parking notes, or photos of the issue. Our team sends everything directly to your assigned professional so they arrive prepared.',
  },
  {
    id: 'refunds',
    question: 'When are refunds or credits issued?',
    answer:
      'If a job is cancelled in line with the policy or does not meet our quality standards, we can issue a refund or ServiceHub credit within 3-5 working days. Contact support and we will keep you updated.',
  },
];
