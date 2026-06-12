import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import BookingTable from "@/components/bookings/BookingTable";
import BookingFilters from "@/components/bookings/BookingFilters";
import type { BookingWithRelations } from "@/types";

interface SearchParams { status?: string; order?: string }

export default async function OwnerBookingsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const session = await auth();
  const sp = await searchParams;

  const halls = await prisma.hall.findMany({
    where: { ownerId: session!.user.id },
    select: { id: true },
  });
  if (halls.length === 0) return <div className="text-gray-400">To&apos;yxona yo&apos;q</div>;

  const hallIds = halls.map((h) => h.id);

  const bookings = await prisma.booking.findMany({
    where: {
      hallId: { in: hallIds },
      ...(sp.status && { status: sp.status as "UPCOMING" | "COMPLETED" | "CANCELLED" }),
    },
    orderBy: { date: (sp.order as "asc" | "desc") ?? "asc" },
    include: {
      hall: { include: { district: true } },
      user: { select: { id: true, firstName: true, lastName: true, phone: true, email: true } },
      services: true,
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Bronlar</h1>
      <BookingFilters />
      <BookingTable bookings={bookings as BookingWithRelations[]} canCancel />
    </div>
  );
}
