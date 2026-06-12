import { notFound } from "next/navigation";
import Link from "next/link";
import { getLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import HallForm from "@/components/halls/HallForm";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";

export default async function AdminEditHallPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const locale = await getLocale();

  const [hall, districts] = await Promise.all([
    prisma.hall.findUnique({
      where: { id },
      include: { photos: true, singers: true, karnay: true, menuItems: true, cars: true },
    }),
    prisma.district.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!hall) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href={`/${locale}/admin/halls/${id}`} className="text-gray-400 hover:text-gray-600">
          <HugeiconsIcon icon={ArrowLeft01Icon} size={20} color="currentColor" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Tahrirlash: {hall.name}</h1>
      </div>
      <HallForm districts={districts} existing={hall} redirectTo={`/${locale}/admin/halls/${id}`} />
    </div>
  );
}
