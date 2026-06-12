import { NextRequest, NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BookingCreateSchema } from "@/lib/validators/booking";
import { calculateAdvancePayment } from "@/lib/utils";

const bookingInclude = {
  hall: { include: { district: true } },
  user: { select: { id: true, firstName: true, lastName: true, phone: true, email: true } },
  services: true,
};

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Ruxsat yo'q" }, { status: 401 });

  const { searchParams } = req.nextUrl;
  const hallId = searchParams.get("hallId") ?? undefined;
  const districtId = searchParams.get("districtId") ?? undefined;
  const status = searchParams.get("status") ?? undefined;
  const order = (searchParams.get("order") ?? "asc") as "asc" | "desc";

  const where: Record<string, unknown> = {};

  if (session.user.role === "USER") {
    where.userId = session.user.id;
  } else if (session.user.role === "OWNER") {
    where.hall = { ownerId: session.user.id };
  }

  if (hallId) where.hallId = hallId;
  if (status) where.status = status;
  if (districtId) where.hall = { ...(where.hall as object), districtId };

  const bookings = await prisma.booking.findMany({
    where,
    orderBy: { date: order },
    include: bookingInclude,
  });

  return NextResponse.json(bookings);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = BookingCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const { hallId, date, guestCount, services = [], guestUser } = parsed.data;

    let session = await auth();
    let userId: string;

    if (!session && guestUser) {
      const hashedPassword = await hash(guestUser.password, 12);
      const newUser = await prisma.user.create({
        data: {
          ...guestUser,
          email: `user_${Date.now()}@toyxona.uz`,
          password: hashedPassword,
          role: "USER",
          isVerified: true,
        },
      });
      userId = newUser.id;
    } else if (session) {
      userId = session.user.id;
    } else {
      return NextResponse.json({ error: "Login qilish kerak" }, { status: 401 });
    }

    const hall = await prisma.hall.findUnique({
      where: { id: hallId, status: "APPROVED" },
      include: { singers: true, cars: true, karnay: true },
    });
    if (!hall) return NextResponse.json({ error: "To'yxona topilmadi" }, { status: 404 });

    const bookingDate = new Date(date);
    const existing = await prisma.booking.findFirst({
      where: {
        hallId,
        date: bookingDate,
        status: { not: "CANCELLED" },
      },
    });
    if (existing) {
      return NextResponse.json({ error: "Bu kun allaqachon bron qilingan" }, { status: 409 });
    }

    const basePrice = guestCount * hall.pricePerSeat;
    const servicesTotal = services.reduce((sum, s) => sum + s.price, 0);
    const totalPrice = basePrice + servicesTotal;
    const advancePayment = calculateAdvancePayment(totalPrice);

    const booking = await prisma.booking.create({
      data: {
        hallId,
        userId,
        date: bookingDate,
        guestCount,
        totalPrice,
        advancePayment,
        services: {
          create: services.map((s) => ({
            serviceType: s.serviceType,
            serviceId: s.serviceId,
            price: s.price,
          })),
        },
      },
      include: bookingInclude,
    });

    return NextResponse.json(booking, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server xatosi" }, { status: 500 });
  }
}
