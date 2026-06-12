import { NextRequest, NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { RegisterOwnerSchema, RegisterUserSchema } from "@/lib/validators/auth";
import { sendOTPEmail } from "@/lib/email";
import { generateOTP } from "@/lib/utils";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { role = "USER", ...data } = body;

    if (role === "OWNER") {
      const parsed = RegisterOwnerSchema.safeParse(data);
      if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
      }

      const existing = await prisma.user.findFirst({
        where: {
          OR: [{ email: parsed.data.email }, { username: parsed.data.username }],
        },
      });
      if (existing) {
        return NextResponse.json({ error: "Email yoki username band" }, { status: 409 });
      }

      const hashedPassword = await hash(parsed.data.password, 12);
      const user = await prisma.user.create({
        data: {
          ...parsed.data,
          password: hashedPassword,
          role: "OWNER",
          isVerified: false,
        },
      });

      const otp = generateOTP();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
      await prisma.oTP.create({
        data: { code: otp, email: user.email, expiresAt, userId: user.id },
      });
      await sendOTPEmail(user.email, otp);

      return NextResponse.json({ message: "OTP yuborildi", email: user.email }, { status: 201 });
    }

    // Regular USER registration
    const parsed = RegisterUserSchema.safeParse(data);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
    if (existing) {
      return NextResponse.json({ error: "Bu email allaqachon band" }, { status: 409 });
    }

    const hashedPassword = await hash(parsed.data.password, 12);
    const user = await prisma.user.create({
      data: {
        ...parsed.data,
        password: hashedPassword,
        role: "USER",
        isVerified: true,
      },
    });

    return NextResponse.json({ id: user.id }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server xatosi" }, { status: 500 });
  }
}
