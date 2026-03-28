import { useMutation } from '@tanstack/react-query';
import {
  PostcodeSearchPayload,
  PostcodeSearchResult,
  searchProvidersByPostcode,
} from '@/lib/public/postcodeSearch';

export function usePostcodeSearch() {
  return useMutation<PostcodeSearchResult, Error, PostcodeSearchPayload>({
    mutationFn: searchProvidersByPostcode,
  });
}
