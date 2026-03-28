import { LucideIcon, Bath, Drill, Hammer, ShieldCheck, Clock8, Coins, Sparkles } from 'lucide-react';

export type ServiceCategory = {
  id: string;
  name: string;
  description: string;
  startingPrice: string;
  icon: LucideIcon;
  accent: string;
};

export type ServiceOffering = {
  id: string;
  title: string;
  summary: string;
  priceFrom: string;
  duration: string;
  rating: number;
};

export type HowItWorksStep = {
  id: string;
  title: string;
  description: string;
};

export type TrustSignal = {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

export type FAQItem = {
  id: string;
  question: string;
  answer: string;
};

export const homepageCopy = {
  hero: {
    eyebrow: 'Trusted UK marketplace',
    title: 'Premium home services, booked with confidence',
    subtitle:
      'Tell us your postcode and we will match you with vetted tradespeople, transparent pricing, and live booking updates.',
    primaryCta: 'Check availability',
    secondaryCta: 'Browse services',
    usp: 'No hidden fees • Insured professionals • 24/7 support',
  },
  stepsIntro: 'Get your job done in three simple steps',
  categoriesHeading: 'Popular categories near you',
  servicesHeading: 'Popular services homeowners love',
  trustHeading: 'Why households choose ServiceHub',
  faqHeading: 'Need a quick answer?',
};

export const publicNavLinks = [
  { href: '#services', label: 'Services' },
  { href: '#how-it-works', label: 'How it works' },
  { href: '#trust', label: 'Trust signals' },
  { href: '#faq', label: 'FAQ' },
  { href: '/support', label: 'Support' },
];

export const footerLinks = {
  services: ['Cleaning', 'Plumbing', 'Electrical', 'Gardening'],
  company: ['About', 'Careers', 'Press', 'Blog'],
  support: ['Help Centre', 'Contact Us', 'Safety', 'Terms'],
  social: [
    { label: 'Instagram', href: '#' },
    { label: 'Twitter', href: '#' },
    { label: 'Facebook', href: '#' },
    { label: 'LinkedIn', href: '#' },
  ],
};

export const serviceCategories: ServiceCategory[] = [
  {
    id: 'plumbing',
    name: 'Plumbing',
    description: 'Emergency repairs, leaks, boiler care, and installations.',
    startingPrice: 'From £65',
    icon: Bath,
    accent: 'bg-sky-100 text-sky-700',
  },
  {
    id: 'electrical',
    name: 'Electrical',
    description: 'Wiring, lighting, safety checks, and smart upgrades.',
    startingPrice: 'From £75',
    icon: Sparkles,
    accent: 'bg-violet-100 text-violet-700',
  },
  {
    id: 'handyman',
    name: 'Handyman',
    description: 'Furniture builds, wall mounting, and general repairs.',
    startingPrice: 'From £49',
    icon: Hammer,
    accent: 'bg-amber-100 text-amber-700',
  },
  {
    id: 'renovation',
    name: 'Renovation',
    description: 'Kitchens, bathrooms, extensions, and bespoke projects.',
    startingPrice: 'Quote only',
    icon: Drill,
    accent: 'bg-emerald-100 text-emerald-700',
  },
];

export const popularServices: ServiceOffering[] = [
  {
    id: 'boiler-repair',
    title: 'Boiler repair & servicing',
    summary: 'Gas Safe engineers on-call for emergency heating issues.',
    priceFrom: 'From £85',
    duration: '1-2 hrs',
    rating: 4.9,
  },
  {
    id: 'deep-clean',
    title: 'Deep home cleaning',
    summary: 'Top-to-bottom clean with eco-friendly products.',
    priceFrom: 'From £160',
    duration: '3-5 hrs',
    rating: 4.8,
  },
  {
    id: 'garden-care',
    title: 'Garden maintenance',
    summary: 'Regular lawn care, hedge trimming, and tidy ups.',
    priceFrom: 'From £55',
    duration: '2 hrs',
    rating: 4.7,
  },
  {
    id: 'rewiring',
    title: 'Electrical safety inspection',
    summary: 'Full EICR with digital report for landlords and homeowners.',
    priceFrom: 'From £120',
    duration: 'Half day',
    rating: 4.9,
  },
];

export const howItWorks: HowItWorksStep[] = [
  {
    id: 'postcode',
    title: 'Enter your postcode',
    description: 'See live availability and pricing for professionals nearby.',
  },
  {
    id: 'compare',
    title: 'Compare & book',
    description: 'Review profiles, ratings, and quotes before confirming.',
  },
  {
    id: 'track',
    title: 'Track every step',
    description: 'Get real-time status updates and support until the job is done.',
  },
];

export const trustSignals: TrustSignal[] = [
  {
    id: 'verified',
    title: 'Vetted professionals',
    description: 'Background-checked, insured, and quality-scored on every job.',
    icon: ShieldCheck,
  },
  {
    id: 'pricing',
    title: 'Transparent pricing',
    description: 'Upfront quotes with protected payments and no hidden extras.',
    icon: Coins,
  },
  {
    id: 'support',
    title: 'Always-on support',
    description: 'UK-based concierge and live tracking for every booking.',
    icon: Clock8,
  },
];

export const faqItems: FAQItem[] = [
  {
    id: 'availability',
    question: 'How quickly can I get a professional?',
    answer:
      'Same-day and next-day appointments are available in most UK cities. Enter your postcode to see real-time availability.',
  },
  {
    id: 'trust',
    question: 'Are the tradespeople vetted?',
    answer:
      'Yes. Every professional completes ID, insurance, and background checks, and must maintain high customer ratings to stay on the platform.',
  },
  {
    id: 'payments',
    question: 'How do payments work?',
    answer:
      'Payments are processed securely once the job is confirmed. You will only be charged after the professional accepts the booking.',
  },
  {
    id: 'coverage',
    question: 'Do you cover my area?',
    answer:
      'We operate across all major UK regions and continue to expand. Use the postcode search to confirm coverage in your area.',
  },
];
