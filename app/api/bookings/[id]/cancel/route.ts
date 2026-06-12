import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session) return NextResponse.json({ error: "Ruxsat yo'q" }, { status: 401 });

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: { hall: true },
    });
    if (!booking) return NextResponse.json({ error: "Topilmadi" }, { status: 404 });

    const canCancel =
      session.user.role === "ADMIN" ||
      booking.userId === session.user.id ||
      (session.user.role === "OWNER" && booking.hall.ownerId === session.user.id);

    if (!canCancel) return NextResponse.json({ error: "Ruxsat yo'q" }, { status: 403 });

    const updated = await prisma.booking.update({
      where: { id },
      data: { status: "CANCELLED" },
    });

    return NextResponse.json(updated);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server xatosi" }, { status: 500 });
  }
}
