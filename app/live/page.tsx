import { Projector } from "./Projector";

export default async function LivePage({ searchParams }: {
  searchParams: Promise<{ photos?: string }>;
}) {
  const { photos } = await searchParams;
  return <Projector photos={photos !== "0"}/>;
}
