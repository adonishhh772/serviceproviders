import { useQuery } from '@tanstack/react-query';
import { fetchServiceDetails, ServiceDetailPayload } from '@/data/public/services';

export function useServiceDetails(categorySlug: string, serviceSlug: string, postcode: string) {
  return useQuery<ServiceDetailPayload, Error>({
    queryKey: ['public-service-detail', categorySlug, serviceSlug, postcode],
    queryFn: () => fetchServiceDetails(categorySlug, serviceSlug, postcode),
  });
}
