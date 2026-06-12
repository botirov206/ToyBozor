import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { HallCreateSchema } from "@/lib/validators/hall";

const hallInclude = {
  district: true,
  owner: { select: { id: true, firstName: true, lastName: true, email: true } },
  photos: true,
  singers: true,
  karnay: true,
  menuItems: true,
  cars: true,
  bookings: { select: { date: true, status: true } },
};

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const search = searchParams.get("search") ?? "";
  const districtId = searchParams.get("districtId") ?? undefined;
  const status = searchParams.get("status") ?? undefined;
  const sortBy = (searchParams.get("sortBy") ?? "createdAt") as string;
  const order = (searchParams.get("order") ?? "desc") as "asc" | "desc";

  const session = await auth();
  const isAdminOrOwner = session?.user.role === "ADMIN" || session?.user.role === "OWNER";

  const halls = await prisma.hall.findMany({
    where: {
      ...(search && { name: { contains: search, mode: "insensitive" } }),
      ...(districtId && { districtId }),
      // Public users only see approved halls
      ...(!isAdminOrOwner && { status: "APPROVED" }),
      ...(status && isAdminOrOwner && { status: status as "PENDING" | "APPROVED" }),
      // Owners only see their own halls
      ...(session?.user.role === "OWNER" && { ownerId: session.user.id }),
    },
    orderBy: { [sortBy]: order },
    include: hallInclude,
  });

  return NextResponse.json(halls);
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: "Ruxsat yo'q" }, { status: 401 });
    if (session.user.role !== "ADMIN" && session.user.role !== "OWNER") {
      return NextResponse.json({ error: "Ruxsat yo'q" }, { status: 403 });
    }

    const body = await req.json();
    const parsed = HallCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const { photos, singers, karnay, menuItems, cars, ...hallData } = parsed.data;

    const hall = await prisma.hall.create({
      data: {
        ...hallData,
        status: session.user.role === "ADMIN" ? "APPROVED" : "PENDING",
        ownerId: session.user.role === "OWNER" ? session.user.id : undefined,
        photos: { create: photos.map((url) => ({ url })) },
        singers: singers?.length ? { create: singers } : undefined,
        karnay: karnay ? { create: karnay } : undefined,
        menuItems: menuItems?.length ? { create: menuItems } : undefined,
        cars: cars?.length ? { create: cars } : undefined,
      },
      include: hallInclude,
    });

    return NextResponse.json(hall, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server xatosi" }, { status: 500 });
  }
}
