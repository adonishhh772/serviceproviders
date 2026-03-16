import { QuoteDetailsScreen } from '@/features/quotes/components/QuoteDetailsScreen';

export default function QuoteDetailsPage({ params }: { params: { quoteId: string } }) {
  return <QuoteDetailsScreen quoteId={params.quoteId} />;
}
