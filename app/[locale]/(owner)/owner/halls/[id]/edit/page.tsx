import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import HallForm from "@/components/halls/HallForm";
import Breadcrumb from "@/components/shared/Breadcrumb";

export default async function OwnerEditHallPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  const locale = await getLocale();
  const { id } = await params;

  const [hall, districts] = await Promise.all([
    prisma.hall.findUnique({
      where: { id, ownerId: session!.user.id },
      include: { photos: true, singers: true, karnay: true, menuItems: true, cars: true },
    }),
    prisma.district.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!hall) redirect(`/${locale}/owner/halls`);

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: "Mening to'yxonalarim", href: `/${locale}/owner/halls` },
          { label: hall.name, href: `/${locale}/owner/halls/${id}` },
          { label: "Tahrirlash" },
        ]}
      />
      <div>
        <h1 className="text-2xl font-bold text-gray-900">To&apos;yxonani tahrirlash</h1>
      </div>
      <HallForm districts={districts} existing={hall} redirectTo={`/${locale}/owner/halls/${id}`} />
    </div>
  );
}
