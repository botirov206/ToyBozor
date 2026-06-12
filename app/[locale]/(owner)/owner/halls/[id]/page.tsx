import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { CalendarCheckIn01Icon, Clock01Icon, BanknoteIcon, PencilEdit01Icon } from "@hugeicons/core-free-icons";
import { formatPrice, formatDate } from "@/lib/utils";
import Breadcrumb from "@/components/shared/Breadcrumb";

export default async function OwnerHallDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  const locale = await getLocale();
  const { id } = await params;

  const hall = await prisma.hall.findUnique({
    where: { id, ownerId: session!.user.id },
    include: {
      district: true,
      photos: { take: 1 },
      _count: { select: { bookings: true } },
      bookings: {
        orderBy: { date: "desc" },
        take: 10,
        include: {
          user: { select: { firstName: true, lastName: true, phone: true } },
        },
      },
    },
  });

  if (!hall) notFound();

  const [revenueAgg, upcomingCount] = await Promise.all([
    prisma.booking.aggregate({
      where: { hallId: id, status: { not: "CANCELLED" } },
      _sum: { totalPrice: true },
    }),
    prisma.booking.count({ where: { hallId: id, status: "UPCOMING" } }),
  ]);

  const revenue = revenueAgg._sum.totalPrice ?? 0;

  const statusBadge = (status: string) => {
    if (status === "APPROVED")
      return (
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700">
          Tasdiqlangan
        </span>
      );
    if (status === "REJECTED")
      return (
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-red-50 text-red-700">
          Rad etilgan
        </span>
      );
    return (
      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700">
        Tasdiq kutmoqda
      </span>
    );
  };

  const bookingStatusLabel = (s: string) => {
    if (s === "UPCOMING") return <span className="text-blue-600 text-xs font-medium">Kutilmoqda</span>;
    if (s === "COMPLETED") return <span className="text-green-600 text-xs font-medium">Bo&apos;lib o&apos;tgan</span>;
    return <span className="text-gray-400 text-xs font-medium">Bekor qilingan</span>;
  };

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: "Mening to'yxonalarim", href: `/${locale}/owner/halls` },
          { label: hall.name },
        ]}
      />

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">{hall.name}</h1>
          {statusBadge(hall.status)}
        </div>
        <Link
          href={`/${locale}/owner/halls/${id}/edit`}
          className="flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          <HugeiconsIcon icon={PencilEdit01Icon} size={16} color="currentColor" />
          Tahrirlash
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6 flex items-center gap-4">
          <div className="p-3 bg-blue-50 rounded-xl">
            <HugeiconsIcon icon={CalendarCheckIn01Icon} size={24} color="#3b82f6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-900">{hall._count.bookings}</div>
            <div className="text-sm text-gray-500">Jami bronlar</div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 flex items-center gap-4">
          <div className="p-3 bg-green-50 rounded-xl">
            <HugeiconsIcon icon={Clock01Icon} size={24} color="#22c55e" />
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-900">{upcomingCount}</div>
            <div className="text-sm text-gray-500">Faol bronlar</div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 flex items-center gap-4">
          <div className="p-3 bg-rose-50 rounded-xl">
            <HugeiconsIcon icon={BanknoteIcon} size={24} color="#f43f5e" />
          </div>
          <div>
            <div className="text-xl font-bold text-gray-900">{formatPrice(revenue)}</div>
            <div className="text-sm text-gray-500">Jami daromad</div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Oxirgi bronlar</h2>
          <Link
            href={`/${locale}/owner/bookings`}
            className="text-sm text-rose-600 hover:underline"
          >
            Barchasini ko&apos;rish →
          </Link>
        </div>
        {hall.bookings.length === 0 ? (
          <div className="px-6 py-8 text-center text-gray-400 text-sm">Hali bron yo&apos;q</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Sana</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Mijoz</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Telefon</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Holat</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Summa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {hall.bookings.map((booking) => (
                <tr key={booking.id} className="hover:bg-gray-50">
                  <td className="px-6 py-3 text-gray-700">{formatDate(booking.date)}</td>
                  <td className="px-6 py-3 text-gray-700">
                    {booking.user.firstName} {booking.user.lastName}
                  </td>
                  <td className="px-6 py-3 text-gray-500">{booking.user.phone ?? "—"}</td>
                  <td className="px-6 py-3">{bookingStatusLabel(booking.status)}</td>
                  <td className="px-6 py-3 font-medium text-gray-900">{formatPrice(booking.totalPrice)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
