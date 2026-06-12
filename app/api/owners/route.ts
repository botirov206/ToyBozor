import { NextRequest, NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { RegisterOwnerSchema } from "@/lib/validators/auth";

export async function GET(_req: NextRequest) {
  const session = await auth();
  if (session?.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Ruxsat yo'q" }, { status: 403 });
  }

  const owners = await prisma.user.findMany({
    where: { role: "OWNER" },
    include: { ownedHalls: { select: { id: true, name: true, status: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(owners);
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (session?.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Ruxsat yo'q" }, { status: 403 });
    }

    const body = await req.json();
    const parsed = RegisterOwnerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const existing = await prisma.user.findFirst({
      where: { OR: [{ email: parsed.data.email }, { username: parsed.data.username }] },
    });
    if (existing) {
      return NextResponse.json({ error: "Email yoki username band" }, { status: 409 });
    }

    const hashedPassword = await hash(parsed.data.password, 12);
    const owner = await prisma.user.create({
      data: { ...parsed.data, password: hashedPassword, role: "OWNER", isVerified: true },
    });

    return NextResponse.json(owner, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server xatosi" }, { status: 500 });
  }
}
