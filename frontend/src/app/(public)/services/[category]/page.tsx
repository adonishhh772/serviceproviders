import { redirect } from 'next/navigation';

type Props = {
  params: { category: string };
  searchParams: Record<string, string | undefined>;
};

export default function CategoryRedirectPage({ params, searchParams }: Props) {
  const postcode = searchParams.postcode ? `&postcode=${encodeURIComponent(searchParams.postcode)}` : '';
  redirect(`/services?category=${params.category}${postcode}`);
}
