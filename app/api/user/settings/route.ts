import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const Schema = z.object({
  twoFactorEnabled: z.boolean().optional(),
  image: z.string().url().optional(),
});

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = Schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid body" }, { status: 400 });

  // ADMIN and OWNER must always have 2FA — block any attempt to disable it
  if (parsed.data.twoFactorEnabled === false && (session.user.role === "ADMIN" || session.user.role === "OWNER")) {
    return NextResponse.json({ error: "2FA is mandatory for this role" }, { status: 403 });
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      ...(parsed.data.twoFactorEnabled !== undefined && { twoFactorEnabled: parsed.data.twoFactorEnabled }),
      ...(parsed.data.image && { image: parsed.data.image }),
    },
  });

  return NextResponse.json({ ok: true });
}
