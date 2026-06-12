import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { getLocale } from "next-intl/server";
import { HugeiconsIcon } from "@hugeicons/react";
import { Building02Icon, CalendarCheckIn01Icon, Clock01Icon, BanknoteIcon, PlusSignCircleIcon } from "@hugeicons/core-free-icons";
import { formatPrice } from "@/lib/utils";
import BookingBarChart from "@/components/charts/BookingBarChart";
import RevenueLineChart from "@/components/charts/RevenueLineChart";
import { groupBookingsByMonth } from "@/lib/chartUtils";
import { subMonths } from "date-fns";

export default async function OwnerDashboard() {
  const session = await auth();
  const locale = await getLocale();

  const halls = await prisma.hall.findMany({
    where: { ownerId: session!.user.id },
    select: { id: true, name: true, status: true },
  });

  if (halls.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-center space-y-4">
        <HugeiconsIcon icon={Building02Icon} size={64} color="#e5e7eb" />
        <h1 className="text-xl font-semibold text-gray-700">Hali to&apos;yxonangiz yo&apos;q</h1>
        <p className="text-gray-400 text-sm">Platformaga to&apos;yxona qo&apos;shing</p>
        <Link
          href={`/${locale}/owner/halls/new`}
          className="flex items-center gap-2 bg-rose-600 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-rose-700 transition-colors"
        >
          <HugeiconsIcon icon={PlusSignCircleIcon} size={16} color="currentColor" />
          To&apos;yxona qo&apos;shish
        </Link>
      </div>
    );
  }

  const hallIds = halls.map((h) => h.id);

  const [totalBookings, upcomingCount, revenueAgg, monthlyBookings, recentBookings] =
    await Promise.all([
      prisma.booking.count({ where: { hallId: { in: hallIds } } }),
      prisma.booking.count({ where: { hallId: { in: hallIds }, status: "UPCOMING" } }),
      prisma.booking.aggregate({
        where: { hallId: { in: hallIds }, status: { not: "CANCELLED" } },
        _sum: { totalPrice: true },
      }),
      prisma.booking.findMany({
        where: {
          hallId: { in: hallIds },
          date: { gte: subMonths(new Date(), 6) },
        },
        select: { date: true, totalPrice: true, status: true },
      }),
      prisma.booking.findMany({
        where: { hallId: { in: hallIds } },
        orderBy: { createdAt: "desc" },
        take: 5,
        include: {
          hall: { select: { name: true } },
          user: { select: { firstName: true, lastName: true } },
        },
      }),
    ]);

  const revenue = revenueAgg._sum.totalPrice ?? 0;
  const chartData = groupBookingsByMonth(monthlyBookings, 6);
  const revenueChartData = chartData.map((d) => ({ month: d.month, revenue: d.revenue }));

  const bookingStatusLabel = (s: string) => {
    if (s === "UPCOMING") return <span className="text-blue-600 text-xs font-medium">Kutilmoqda</span>;
    if (s === "COMPLETED") return <span className="text-green-600 text-xs font-medium">Bo&apos;lib o&apos;tgan</span>;
    return <span className="text-gray-400 text-xs font-medium">Bekor qilingan</span>;
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Boshqaruv paneli</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Link
          href={`/${locale}/owner/halls`}
          className="bg-white rounded-xl border border-gray-200 p-6 flex items-center gap-4 hover:shadow-sm transition-shadow"
        >
          <div className="p-3 bg-rose-50 rounded-xl">
            <HugeiconsIcon icon={Building02Icon} size={24} color="currentColor" className="text-rose-500" />
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-900">{halls.length}</div>
            <div className="text-sm text-gray-500">Jami to&apos;yxonalar</div>
          </div>
        </Link>

        <div className="bg-white rounded-xl border border-gray-200 p-6 flex items-center gap-4">
          <div className="p-3 bg-blue-50 rounded-xl">
            <HugeiconsIcon icon={CalendarCheckIn01Icon} size={24} color="#3b82f6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-900">{totalBookings}</div>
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
          <div className="p-3 bg-purple-50 rounded-xl">
            <HugeiconsIcon icon={BanknoteIcon} size={24} color="#a855f7" />
          </div>
          <div>
            <div className="text-lg font-bold text-gray-900">{formatPrice(revenue)}</div>
            <div className="text-sm text-gray-500">Jami daromad</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BookingBarChart data={chartData} title="Oylik bronlar (so'nggi 6 oy)" />
        <RevenueLineChart data={revenueChartData} title="Daromad dinamikasi (so'nggi 6 oy)" />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Oxirgi bronlar</h2>
          <Link href={`/${locale}/owner/bookings`} className="text-sm text-rose-600 hover:underline">
            Barchasini ko&apos;rish →
          </Link>
        </div>
        {recentBookings.length === 0 ? (
          <div className="px-6 py-8 text-center text-gray-400 text-sm">Hali bron yo&apos;q</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Mijoz</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">To&apos;yxona</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Holat</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Summa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recentBookings.map((b) => (
                <tr key={b.id} className="hover:bg-gray-50">
                  <td className="px-6 py-3 text-gray-700">
                    {b.user.firstName} {b.user.lastName}
                  </td>
                  <td className="px-6 py-3 text-gray-500">{b.hall.name}</td>
                  <td className="px-6 py-3">{bookingStatusLabel(b.status)}</td>
                  <td className="px-6 py-3 font-medium text-gray-900">{formatPrice(b.totalPrice)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
