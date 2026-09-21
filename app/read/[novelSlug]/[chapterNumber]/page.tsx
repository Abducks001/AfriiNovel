import { redirect } from "next/navigation";

type Props = { params: { novelSlug: string; chapterNumber: string } };

export default async function ReadPage({ params }: Props) {
  const novelSlug = params.novelSlug;
  const chapterNumber = Number(params.chapterNumber || 1);

  redirect(`/novels/${novelSlug}/chapter-${chapterNumber}`);
}
