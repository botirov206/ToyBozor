import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Ruxsat yo'q" }, { status: 401 });

  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      hall: { include: { district: true } },
      user: { select: { id: true, firstName: true, lastName: true, phone: true } },
      services: true,
    },
  });

  if (!booking) return NextResponse.json({ error: "Topilmadi" }, { status: 404 });

  const canView =
    session.user.role === "ADMIN" ||
    booking.userId === session.user.id ||
    (session.user.role === "OWNER" && booking.hall.ownerId === session.user.id);

  if (!canView) return NextResponse.json({ error: "Ruxsat yo'q" }, { status: 403 });

  return NextResponse.json(booking);
}
