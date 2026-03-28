import { ProviderDetailsScreen } from '@/features/providers/components/ProviderDetailsScreen';

type ProviderDetailsPageProps = {
  params: Promise<{ providerId: string }>;
};

export default async function ProviderDetailsPage({ params }: ProviderDetailsPageProps) {
  const { providerId } = await params;
  return <ProviderDetailsScreen providerId={providerId} />;
}
