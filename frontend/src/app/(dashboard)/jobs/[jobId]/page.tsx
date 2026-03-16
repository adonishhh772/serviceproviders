import { JobDetailsScreen } from '@/features/jobs/components/JobDetailsScreen';

export default function JobDetailsPage({ params }: { params: { jobId: string } }) {
  return <JobDetailsScreen jobId={params.jobId} />;
}
