import { httpRequest } from '@/lib/api/httpClient';

export type BookingMode = 'instant' | 'guided' | 'quote';

export type ServiceBadgeType = BookingMode | 'same-day' | 'emergency';

const bookingModeMap: Record<string, BookingMode> = {
  instant_book: 'instant',
  guided_estimate: 'guided',
  quote_required: 'quote',
};

const toPublicBookingMode = (value: string): BookingMode => bookingModeMap[value] ?? 'quote';

export const bookingModeLabels: Record<BookingMode, string> = {
  instant: 'Instant book',
  guided: 'Guided estimate',
  quote: 'Quote required',
};

export type ServiceAvailability = {
  id: string;
  slug: string;
  title: string;
  description: string;
  startingPrice: string;
  bookingMode: BookingMode;
  isSameDay?: boolean;
  isEmergency?: boolean;
};

export type ServiceCategoryGroup = {
  id: string;
  name: string;
  summary: string;
  services: ServiceAvailability[];
};

export type ServiceFilters = {
  category: 'all' | string;
  bookingMode: 'all' | BookingMode;
  emergencyOnly: boolean;
};

export type ProviderSummary = {
  id: string;
  displayName: string | null;
  basePostcode: string | null;
  status: string | null;
};

export type ServiceDetail = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  heroCopy: string | null;
  availabilityNote: string | null;
  bookingMode: BookingMode;
  startingPrice: string;
  duration: string | null;
  pricing: { label: string; description: string | null; amount: string | null }[];
  faq: { question: string; answer: string }[];
};

export type ServiceDetailPayload = {
  postcode: string;
  categoryName: string;
  service: ServiceDetail;
  providers: ProviderSummary[];
};

export type PostcodeServicesPayload = {
  postcode: string;
  supported: boolean;
  categories: ServiceCategoryGroup[];
  availableCategories: { id: string; name: string }[];
};

export type ServiceBookingRequestPayload = {
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  postcode: string;
  addressLine: string;
  city?: string;
  description?: string;
};

export type ServiceBookingResponsePayload = {
  jobId: string;
  status: string;
  message: string;
};

type ApiServiceAvailability = {
  id: string;
  slug: string;
  title: string;
  description: string;
  starting_price: string;
  booking_mode: string;
  is_same_day?: boolean;
  is_emergency?: boolean;
};

type ApiServiceCategory = {
  id: string;
  name: string;
  summary: string;
  services: ApiServiceAvailability[];
};

type PostcodeServicesApiResponse = {
  postcode: string;
  supported: boolean;
  categories: ApiServiceCategory[];
  available_categories: { id: string; name: string }[];
};

type ServiceDetailApiResponse = {
  postcode: string;
  category_name: string;
  service_id: string;
  service_slug: string;
  service_name: string;
  hero_copy: string | null;
  long_description: string | null;
  availability_note: string | null;
  booking_mode: string;
  starting_price: string;
  default_duration_minutes: number | null;
  pricing: { label: string; description: string | null; amount: string | null }[];
  faqs: { question: string; answer: string }[];
  providers: { id: string; display_name: string | null; base_postcode: string | null; status: string | null }[];
};

type ServiceBookingResponseApi = {
  job_id: string;
  status: string;
  message: string;
};

const mapService = (service: ApiServiceAvailability): ServiceAvailability => ({
  id: service.id,
  slug: service.slug,
  title: service.title,
  description: service.description,
  startingPrice: service.starting_price,
  bookingMode: toPublicBookingMode(service.booking_mode),
  isSameDay: service.is_same_day,
  isEmergency: service.is_emergency,
});

const mapCategory = (category: ApiServiceCategory): ServiceCategoryGroup => ({
  id: category.id,
  name: category.name,
  summary: category.summary,
  services: category.services.map(mapService),
});

const toBackendBookingMode = (mode: BookingMode | 'all'): string | null => {
  if (mode === 'all') return null;
  const entry = Object.entries(bookingModeMap).find(([, value]) => value === mode);
  return entry ? entry[0] : null;
};

export async function fetchPostcodeServices(
  postcode: string,
  filters: ServiceFilters
): Promise<PostcodeServicesPayload> {
  const payload = {
    postcode,
    category: filters.category === 'all' ? null : filters.category,
    booking_mode: toBackendBookingMode(filters.bookingMode),
    emergency_only: filters.emergencyOnly,
  };

  const response = await httpRequest<PostcodeServicesApiResponse>('/public/services/search', {
    method: 'POST',
    body: payload,
  });

  return {
    postcode: response.postcode,
    supported: response.supported,
    categories: response.categories.map(mapCategory),
    availableCategories: response.available_categories,
  };
}

const formatDuration = (minutes: number | null): string | null => {
  if (!minutes) return null;
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  if (remainder === 0) return `${hours} hr${hours > 1 ? 's' : ''}`;
  return `${hours}h ${remainder}m`;
};

export async function fetchServiceDetails(
  categorySlug: string,
  serviceSlug: string,
  postcode: string
): Promise<ServiceDetailPayload> {
  const query = new URLSearchParams({ postcode }).toString();
  const response = await httpRequest<ServiceDetailApiResponse>(
    `/public/services/${encodeURIComponent(categorySlug)}/${encodeURIComponent(serviceSlug)}?${query}`
  );

  return {
    postcode: response.postcode,
    categoryName: response.category_name,
    service: {
      id: response.service_id,
      slug: response.service_slug,
      title: response.service_name,
      description: response.long_description,
      heroCopy: response.hero_copy,
      availabilityNote: response.availability_note,
      bookingMode: toPublicBookingMode(response.booking_mode),
      startingPrice: response.starting_price,
      duration: formatDuration(response.default_duration_minutes),
      pricing: response.pricing.map((item) => ({
        label: item.label,
        description: item.description ?? item.amount,
        amount: item.amount,
      })),
      faq: response.faqs.map((item) => ({ question: item.question, answer: item.answer })),
    },
    providers: response.providers.map((provider) => ({
      id: provider.id,
      displayName: provider.display_name,
      basePostcode: provider.base_postcode,
      status: provider.status,
    })),
  };
}

export async function submitServiceBooking(
  serviceId: string,
  payload: ServiceBookingRequestPayload
): Promise<ServiceBookingResponsePayload> {
  const response = await httpRequest<ServiceBookingResponseApi>(`/public/services/${encodeURIComponent(serviceId)}/book`, {
    method: 'POST',
    body: {
      customer_name: payload.customerName,
      customer_email: payload.customerEmail ?? null,
      customer_phone: payload.customerPhone ?? null,
      postcode: payload.postcode,
      address_line: payload.addressLine,
      city: payload.city ?? null,
      description: payload.description ?? null,
    },
  });

  return {
    jobId: response.job_id,
    status: response.status,
    message: response.message,
  };
}
