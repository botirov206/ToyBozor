import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import BookingTable from "@/components/bookings/BookingTable";
import BookingFilters from "@/components/bookings/BookingFilters";
import type { BookingWithRelations } from "@/types";

interface SearchParams {
  hallId?: string;
  districtId?: string;
  status?: string;
  order?: string;
}

export default async function AdminBookingsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const t = await getTranslations("admin");
  const sp = await searchParams;

  const bookings = await prisma.booking.findMany({
    where: {
      ...(sp.hallId && { hallId: sp.hallId }),
      ...(sp.status && { status: sp.status as "UPCOMING" | "COMPLETED" | "CANCELLED" }),
      ...(sp.districtId && { hall: { districtId: sp.districtId } }),
    },
    orderBy: { date: (sp.order as "asc" | "desc") ?? "asc" },
    include: {
      hall: { include: { district: true } },
      user: { select: { id: true, firstName: true, lastName: true, phone: true, email: true } },
      services: true,
    },
  });

  const [halls, districts] = await Promise.all([
    prisma.hall.findMany({ orderBy: { name: "asc" } }),
    prisma.district.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">{t("bookings")}</h1>
      <BookingFilters districts={districts} halls={halls} />
      <BookingTable bookings={bookings as BookingWithRelations[]} canCancel />
    </div>
  );
}
