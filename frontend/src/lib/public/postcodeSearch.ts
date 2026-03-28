import { httpRequest } from '@/lib/api/httpClient';

export type PostcodeSearchPayload = {
  postcode: string;
};

export type ProviderSearchMatch = {
  id: string;
  display_name: string | null;
  provider_type: 'company' | 'sole_provider';
  base_postcode: string | null;
  service_radius_km: number | null;
};

export type PostcodeSearchResult = {
  postcode: string;
  normalized_postcode: string;
  total_matches: number;
  message: string;
  providers: ProviderSearchMatch[];
};

export async function searchProvidersByPostcode(
  payload: PostcodeSearchPayload
): Promise<PostcodeSearchResult> {
  return httpRequest<PostcodeSearchResult>('/providers/public/search', {
    method: 'POST',
    body: payload,
  });
}
