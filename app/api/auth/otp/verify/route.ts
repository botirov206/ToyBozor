import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { OTPVerifySchema } from "@/lib/validators/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = OTPVerifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const { email, code } = parsed.data;

    const otp = await prisma.oTP.findFirst({
      where: { email, code, used: false, expiresAt: { gt: new Date() } },
      orderBy: { id: "desc" },
    });

    if (!otp) {
      return NextResponse.json({ error: "OTP noto'g'ri yoki muddati o'tgan" }, { status: 400 });
    }

    await prisma.oTP.update({ where: { id: otp.id }, data: { used: true } });
    await prisma.user.update({ where: { email }, data: { isVerified: true } });

    return NextResponse.json({ message: "Tasdiqlandi" });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server xatosi" }, { status: 500 });
  }
}
