import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { getLocale } from "next-intl/server";
import { HugeiconsIcon } from "@hugeicons/react";
import { Building02Icon, PlusSignCircleIcon, EyeIcon, PencilEdit01Icon } from "@hugeicons/core-free-icons";
import { formatPrice } from "@/lib/utils";

export default async function OwnerHallsPage() {
  const session = await auth();
  const locale = await getLocale();

  const halls = await prisma.hall.findMany({
    where: { ownerId: session!.user.id },
    include: {
      district: true,
      photos: { take: 1 },
      _count: { select: { bookings: true } },
      bookings: {
        where: { status: { not: "CANCELLED" } },
        select: { totalPrice: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const statusBadge = (status: string) => {
    if (status === "APPROVED")
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700">
          Tasdiqlangan
        </span>
      );
    if (status === "REJECTED")
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-700">
          Rad etilgan
        </span>
      );
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700">
        Tasdiq kutmoqda
      </span>
    );
  };

  if (halls.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Mening to&apos;yxonalarim</h1>
          <Link
            href={`/${locale}/owner/halls/new`}
            className="flex items-center gap-2 bg-rose-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-rose-700 transition-colors"
          >
            <HugeiconsIcon icon={PlusSignCircleIcon} size={16} color="currentColor" />
            Yangi to&apos;yxona
          </Link>
        </div>
        <div className="flex flex-col items-center justify-center h-64 text-center space-y-4 bg-white rounded-xl border border-gray-200">
          <HugeiconsIcon icon={Building02Icon} size={56} color="#e5e7eb" />
          <p className="text-gray-500">Hali to&apos;yxona qo&apos;shmadingiz</p>
          <Link
            href={`/${locale}/owner/halls/new`}
            className="flex items-center gap-2 bg-rose-600 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-rose-700 transition-colors"
          >
            <HugeiconsIcon icon={PlusSignCircleIcon} size={16} color="currentColor" />
            To&apos;yxona qo&apos;shish
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Mening to&apos;yxonalarim</h1>
        <Link
          href={`/${locale}/owner/halls/new`}
          className="flex items-center gap-2 bg-rose-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-rose-700 transition-colors"
        >
          <HugeiconsIcon icon={PlusSignCircleIcon} size={16} color="currentColor" />
          Yangi to&apos;yxona
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                To&apos;yxona
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Rayon
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Sig&apos;im
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Holat
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Bronlar
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Daromad
              </th>
              <th className="px-6 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {halls.map((hall) => {
              const revenue = hall.bookings.reduce((s, b) => s + b.totalPrice, 0);
              return (
                <tr key={hall.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">{hall.name}</div>
                    <div className="text-xs text-gray-400">{hall.address}</div>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{hall.district.name}</td>
                  <td className="px-6 py-4 text-gray-600">{hall.capacity} o&apos;rindiq</td>
                  <td className="px-6 py-4">{statusBadge(hall.status)}</td>
                  <td className="px-6 py-4 text-gray-600">{hall._count.bookings}</td>
                  <td className="px-6 py-4 font-medium text-gray-900">{formatPrice(revenue)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 justify-end">
                      <Link
                        href={`/${locale}/owner/halls/${hall.id}`}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                        title="Ko'rish"
                      >
                        <HugeiconsIcon icon={EyeIcon} size={16} color="currentColor" />
                      </Link>
                      <Link
                        href={`/${locale}/owner/halls/${hall.id}/edit`}
                        className="p-1.5 text-gray-500 hover:bg-gray-100 rounded transition-colors"
                        title="Tahrirlash"
                      >
                        <HugeiconsIcon icon={PencilEdit01Icon} size={16} color="currentColor" />
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
