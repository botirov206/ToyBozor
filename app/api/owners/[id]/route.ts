import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await auth();
    if (session?.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Ruxsat yo'q" }, { status: 403 });
    }

    const { hallId } = await req.json();
    if (!hallId) return NextResponse.json({ error: "hallId kerak" }, { status: 400 });

    const hall = await prisma.hall.update({
      where: { id: hallId },
      data: { ownerId: id },
    });

    return NextResponse.json(hall);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server xatosi" }, { status: 500 });
  }
}
