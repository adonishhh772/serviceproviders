import { JobDetailsScreen } from '@/features/jobs/components/JobDetailsScreen';

type Props = {
  params: Promise<{ jobId: string }>;
};

export default async function JobDetailsPage({ params }: Props) {
  const resolved = await params;
  return <JobDetailsScreen jobId={resolved.jobId} />;
}
