import { notFound } from "next/navigation";
import Link from "next/link";
import { getLocale } from "next-intl/server";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { formatPrice, formatDate } from "@/lib/utils";
import HallCalendar from "@/components/halls/HallCalendar";
import AdminHallActions from "@/components/halls/AdminHallActions";
import BookingDetailModal from "@/components/bookings/BookingDetailModal";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, Location01Icon, Call02Icon, UserGroup02Icon, BanknoteIcon } from "@hugeicons/core-free-icons";

export default async function AdminHallDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const locale = await getLocale();

  const hall = await prisma.hall.findUnique({
    where: { id },
    include: {
      district: true,
      owner: { select: { firstName: true, lastName: true, email: true } },
      photos: true,
      singers: true,
      karnay: true,
      menuItems: true,
      cars: true,
      bookings: {
        include: {
          user: { select: { firstName: true, lastName: true, phone: true } },
        },
        orderBy: { date: "asc" },
      },
    },
  });

  if (!hall) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href={`/${locale}/admin/halls`} className="text-gray-400 hover:text-gray-600">
            <HugeiconsIcon icon={ArrowLeft01Icon} size={20} color="currentColor" />
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">{hall.name}</h1>
          <span
            className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${
              hall.status === "APPROVED"
                ? "bg-green-100 text-green-700"
                : "bg-amber-100 text-amber-700"
            }`}
          >
            {hall.status === "APPROVED" ? "Tasdiqlangan" : "Tasdiqlanmagan"}
          </span>
        </div>
        <AdminHallActions hall={hall} locale={locale} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Info */}
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2 h-48">
            {hall.photos.slice(0, 3).map((p, i) => (
              <div key={p.id} className={`relative rounded-xl overflow-hidden ${i === 0 ? "col-span-2" : ""}`}>
                <Image src={p.url} alt="" fill className="object-cover" />
              </div>
            ))}
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5 grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2 text-gray-600">
              <HugeiconsIcon icon={Location01Icon} size={16} color="#fb7185" />
              {hall.district.name}
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <HugeiconsIcon icon={Call02Icon} size={16} color="#fb7185" />
              {hall.phone}
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <HugeiconsIcon icon={UserGroup02Icon} size={16} color="#fb7185" />
              {hall.capacity} o&apos;rindiq
            </div>
            <div className="flex items-center gap-2 font-semibold text-rose-600">
              <HugeiconsIcon icon={BanknoteIcon} size={16} color="currentColor" />
              {formatPrice(hall.pricePerSeat)}
            </div>
            {hall.owner && (
              <div className="col-span-2 text-gray-500">
                Egasi: {hall.owner.firstName} {hall.owner.lastName} ({hall.owner.email})
              </div>
            )}
          </div>
        </div>

        {/* Calendar */}
        <div>
          <h2 className="font-semibold text-gray-900 mb-3">Bron kalendari</h2>
          <HallCalendar bookings={hall.bookings} readOnly />
        </div>
      </div>

      {/* Bookings table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200">
          <h2 className="font-semibold text-gray-900">Bronlar ({hall.bookings.length})</h2>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Sana</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Kim</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">O&apos;rindiqlar</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Holat</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {hall.bookings.map((b) => (
              <tr key={b.id}>
                <td className="px-4 py-3 text-gray-700">{formatDate(b.date)}</td>
                <td className="px-4 py-3 text-gray-600">
                  {b.user.firstName} {b.user.lastName}
                  {b.user.phone && <span className="text-gray-400 ml-1">({b.user.phone})</span>}
                </td>
                <td className="px-4 py-3 text-gray-600">{b.guestCount}</td>
                <td className="px-4 py-3">
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      b.status === "UPCOMING"
                        ? "bg-blue-100 text-blue-700"
                        : b.status === "COMPLETED"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                    }`}
                  >
                    {b.status === "UPCOMING" ? "Endi bo'ladigan" : b.status === "COMPLETED" ? "Bo'lib o'tgan" : "Bekor qilingan"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {hall.bookings.length === 0 && (
          <div className="text-center py-8 text-gray-400">Hali bron yo&apos;q</div>
        )}
      </div>
    </div>
  );
}
