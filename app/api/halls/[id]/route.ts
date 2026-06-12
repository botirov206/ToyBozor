import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { HallUpdateSchema } from "@/lib/validators/hall";

const hallInclude = {
  district: true,
  owner: { select: { id: true, firstName: true, lastName: true, email: true } },
  photos: true,
  singers: true,
  karnay: true,
  menuItems: true,
  cars: true,
  bookings: {
    select: {
      id: true,
      date: true,
      guestCount: true,
      status: true,
      user: { select: { firstName: true, lastName: true, phone: true } },
    },
  },
};

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const hall = await prisma.hall.findUnique({ where: { id }, include: hallInclude });
  if (!hall) return NextResponse.json({ error: "Topilmadi" }, { status: 404 });
  return NextResponse.json(hall);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session) return NextResponse.json({ error: "Ruxsat yo'q" }, { status: 401 });

    const hall = await prisma.hall.findUnique({ where: { id } });
    if (!hall) return NextResponse.json({ error: "Topilmadi" }, { status: 404 });

    const canEdit =
      session.user.role === "ADMIN" ||
      (session.user.role === "OWNER" && hall.ownerId === session.user.id);
    if (!canEdit) return NextResponse.json({ error: "Ruxsat yo'q" }, { status: 403 });

    const body = await req.json();
    const parsed = HallUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const { photos, singers, karnay, menuItems, cars, ...hallData } = parsed.data;

    const updated = await prisma.hall.update({
      where: { id },
      data: {
        ...hallData,
        ...(photos && {
          photos: { deleteMany: {}, create: photos.map((url) => ({ url })) },
        }),
        ...(singers && {
          singers: { deleteMany: {}, create: singers },
        }),
        ...(karnay !== undefined && {
          karnay: { upsert: { create: karnay, update: karnay } },
        }),
        ...(menuItems && {
          menuItems: { deleteMany: {}, create: menuItems },
        }),
        ...(cars && {
          cars: { deleteMany: {}, create: cars },
        }),
      },
      include: hallInclude,
    });

    return NextResponse.json(updated);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server xatosi" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await auth();
    if (session?.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Ruxsat yo'q" }, { status: 403 });
    }
    await prisma.hall.delete({ where: { id } });
    return NextResponse.json({ message: "O'chirildi" });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server xatosi" }, { status: 500 });
  }
}
