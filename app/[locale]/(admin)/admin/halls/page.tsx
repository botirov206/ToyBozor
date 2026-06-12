import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import HallFilters from "@/components/halls/HallFilters";
import AdminHallActions from "@/components/halls/AdminHallActions";
import DashboardPageHeader from "@/components/shared/DashboardPageHeader";
import { HugeiconsIcon } from "@hugeicons/react";
import { PlusSignCircleIcon, CheckmarkCircle01Icon, Clock01Icon, Cancel01Icon } from "@hugeicons/core-free-icons";

interface SearchParams {
  search?: string;
  districtId?: string;
  status?: string;
  sortBy?: string;
  order?: string;
}

export default async function AdminHallsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const t = await getTranslations("admin");
  const locale = await getLocale();
  const sp = await searchParams;

  const halls = await prisma.hall.findMany({
    where: {
      ...(sp.search && { name: { contains: sp.search, mode: "insensitive" } }),
      ...(sp.districtId && { districtId: sp.districtId }),
      ...(sp.status && { status: sp.status as "PENDING" | "APPROVED" | "REJECTED" }),
    },
    orderBy: { [(sp.sortBy as string) || "createdAt"]: (sp.order as "asc" | "desc") || "desc" },
    include: {
      district: true,
      owner: { select: { firstName: true, lastName: true } },
      photos: { take: 1 },
      _count: { select: { bookings: true } },
    },
  });

  const districts = await prisma.district.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title={t("halls")}
        action={
          <Link
            href={`/${locale}/admin/halls/new`}
            className="flex items-center gap-2 bg-rose-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-rose-700 transition-colors"
          >
            <HugeiconsIcon icon={PlusSignCircleIcon} size={16} color="currentColor" />
            {t("addHall")}
          </Link>
        }
      />

      <HallFilters districts={districts} showStatus />

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Nomi</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Rayon</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Sig&apos;im</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Narx</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Egasi</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Holat</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Amallar</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {halls.map((hall) => (
              <tr key={hall.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3">
                  <Link href={`/${locale}/admin/halls/${hall.id}`} className="font-medium text-gray-900 hover:text-rose-600 transition-colors">
                    {hall.name}
                  </Link>
                </td>
                <td className="px-4 py-3 text-gray-500">{hall.district.name}</td>
                <td className="px-4 py-3 text-gray-500">{hall.capacity}</td>
                <td className="px-4 py-3 text-gray-500">{formatPrice(hall.pricePerSeat)}</td>
                <td className="px-4 py-3 text-gray-500">
                  {hall.owner ? `${hall.owner.firstName} ${hall.owner.lastName}` : "—"}
                </td>
                <td className="px-4 py-3">
                  {hall.status === "APPROVED" ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700 bg-green-100 px-2.5 py-0.5 rounded-full">
                      <HugeiconsIcon icon={CheckmarkCircle01Icon} size={12} color="currentColor" />
                      {t("approved")}
                    </span>
                  ) : hall.status === "REJECTED" ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700 bg-red-100 px-2.5 py-0.5 rounded-full">
                      <HugeiconsIcon icon={Cancel01Icon} size={12} color="currentColor" />
                      {t("rejected")}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-full">
                      <HugeiconsIcon icon={Clock01Icon} size={12} color="currentColor" />
                      {t("pending")}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <AdminHallActions hall={hall} locale={locale} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {halls.length === 0 && (
          <div className="text-center py-12 text-gray-400">To&apos;yxona topilmadi</div>
        )}
      </div>
    </div>
  );
}
