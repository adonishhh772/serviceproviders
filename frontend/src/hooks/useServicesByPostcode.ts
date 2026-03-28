import { useQuery } from '@tanstack/react-query';
import { fetchPostcodeServices, PostcodeServicesPayload, ServiceFilters } from '@/data/public/services';

export function useServicesByPostcode(postcode: string, filters: ServiceFilters) {
  return useQuery<PostcodeServicesPayload, Error>({
    queryKey: ['public-services-by-postcode', postcode, filters],
    queryFn: () => fetchPostcodeServices(postcode, filters),
  });
}
