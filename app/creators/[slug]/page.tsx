import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CreatorProfileView from "@/components/CreatorProfileView";
import { getCreatorBySlug, isFollowing } from "@/lib/services/creators";
import { getSessionUser } from "@/lib/auth/session";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getCreatorBySlug(slug);
  return {
    title: data ? `${data.creator.name} — ByteSpace` : "Creator — ByteSpace",
    description: data?.creator.headline || undefined,
  };
}

export default async function CreatorProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getCreatorBySlug(slug);
  if (!data) notFound();

  const user = await getSessionUser();
  const following = user ? await isFollowing(user.id, data.creator.id) : false;

  return (
    <>
      <Header />
      <CreatorProfileView
        creator={data.creator}
        courses={data.courses}
        isFollowing={following}
        isAuthed={Boolean(user)}
        isSelf={user?.id === data.creator.id}
      />
      <Footer />
    </>
  );
}
