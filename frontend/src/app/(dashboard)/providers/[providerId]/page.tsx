import { ProviderDetailsScreen } from '@/features/providers/components/ProviderDetailsScreen';

export default function ProviderDetailsPage({ params }: { params: { providerId: string } }) {
  return <ProviderDetailsScreen providerId={params.providerId} />;
}
