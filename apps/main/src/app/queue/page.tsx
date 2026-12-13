import QueuePage from "@/components/queue-page";

interface QueueRouteProps {
  searchParams: Promise<{ taker?: string | string[] }>;
}

export default async function QueueRoute({ searchParams }: QueueRouteProps) {
  const params = await searchParams;
  const taker = Array.isArray(params.taker) ? params.taker[0] : params.taker;

  return <QueuePage initialTakerId={taker} />;
}
