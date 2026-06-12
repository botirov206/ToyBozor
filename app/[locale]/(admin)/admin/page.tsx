import { prisma } from "@/lib/prisma";
import { HugeiconsIcon } from "@hugeicons/react";
import { Building02Icon, UserGroup02Icon, CalendarCheckIn01Icon, Clock01Icon } from "@hugeicons/core-free-icons";
import { subDays } from "date-fns";
import { groupBookingsByDay } from "@/lib/chartUtils";
import BookingLineChart from "@/components/charts/BookingLineChart";
import HallStatusPieChart from "@/components/charts/HallStatusPieChart";
import AdminHallActions from "@/components/halls/AdminHallActions";
import { getLocale } from "next-intl/server";
import { formatDate } from "@/lib/utils";

export default async function AdminDashboard() {
  const locale = await getLocale();

  const [
    hallsTotal,
    hallsPending,
    hallsRejected,
    ownersTotal,
    upcomingBookings,
    bookingsLast14Days,
    pendingHalls,
  ] = await Promise.all([
    prisma.hall.count(),
    prisma.hall.count({ where: { status: "PENDING" } }),
    prisma.hall.count({ where: { status: "REJECTED" } }),
    prisma.user.count({ where: { role: "OWNER" } }),
    prisma.booking.count({ where: { status: "UPCOMING" } }),
    prisma.booking.findMany({
      where: { date: { gte: subDays(new Date(), 14) } },
      select: { date: true },
    }),
    prisma.hall.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        district: true,
        owner: { select: { firstName: true, lastName: true } },
      },
    }),
  ]);

  const hallsApproved = hallsTotal - hallsPending - hallsRejected;
  const bookingChartData = groupBookingsByDay(bookingsLast14Days, 14);

  const stats: { label: string; value: number; icon: typeof Building02Icon; color: string }[] = [
    { label: "Jami to'yxonalar", value: hallsTotal, icon: Building02Icon, color: "text-blue-500 bg-blue-50" },
    { label: "Tasdiq kutmoqda", value: hallsPending, icon: Clock01Icon, color: "text-amber-500 bg-amber-50" },
    { label: "Egalar", value: ownersTotal, icon: UserGroup02Icon, color: "text-purple-500 bg-purple-50" },
    { label: "Faol bronlar", value: upcomingBookings, icon: CalendarCheckIn01Icon, color: "text-green-500 bg-green-50" },
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-gray-900">Boshqaruv paneli</h1>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((s) => (
            <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-6 flex items-center gap-4">
              <div className={`p-3 rounded-xl ${s.color}`}>
                <HugeiconsIcon icon={s.icon} size={24} color="currentColor" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{s.value}</div>
                <div className="text-sm text-gray-500">{s.label}</div>
              </div>
            </div>
          ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <BookingLineChart data={bookingChartData} title="Bronlar (so'nggi 14 kun)" />
        </div>
        <div>
          <HallStatusPieChart
            pending={hallsPending}
            approved={hallsApproved}
            rejected={hallsRejected}
            title="To'yxonalar holati"
          />
        </div>
      </div>

      {/* Pending halls approval list */}
      {pendingHalls.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Tasdiqlash kutayotgan to&apos;yxonalar</h2>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Nomi</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Rayon</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Egasi</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Sana</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {pendingHalls.map((hall) => (
                <tr key={hall.id} className="hover:bg-gray-50">
                  <td className="px-6 py-3 font-medium text-gray-900">{hall.name}</td>
                  <td className="px-6 py-3 text-gray-600">{hall.district.name}</td>
                  <td className="px-6 py-3 text-gray-600">
                    {hall.owner ? `${hall.owner.firstName} ${hall.owner.lastName}` : "—"}
                  </td>
                  <td className="px-6 py-3 text-gray-500">{formatDate(hall.createdAt)}</td>
                  <td className="px-6 py-3">
                    <AdminHallActions hall={hall} locale={locale} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
