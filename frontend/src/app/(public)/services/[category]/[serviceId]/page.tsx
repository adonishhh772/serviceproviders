import { ServiceDetailsPage } from '@/components/public/services/ServiceDetailsPage';

type Props = {
  params: Promise<{ category: string; serviceId: string }>;
};

export default async function ServiceDetailRoute({ params }: Props) {
  const resolved = await params;
  return <ServiceDetailsPage categoryId={resolved.category} serviceId={resolved.serviceId} />;
}
