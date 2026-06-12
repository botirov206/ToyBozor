import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import HallForm from "@/components/halls/HallForm";
import { getLocale } from "next-intl/server";

export default async function OwnerEditHallPage() {
  const session = await auth();
  const locale = await getLocale();

  const [hall, districts] = await Promise.all([
    prisma.hall.findFirst({
      where: { ownerId: session!.user.id },
      include: { photos: true, singers: true, karnay: true, menuItems: true, cars: true },
    }),
    prisma.district.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!hall) redirect(`/${locale}/owner/hall/register`);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">To&apos;yxonani tahrirlash</h1>
      <HallForm districts={districts} existing={hall} redirectTo={`/${locale}/owner`} />
    </div>
  );
}
