import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import OwnerSidebar from "@/components/layout/OwnerSidebar";

export default async function OwnerLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const session = await auth();

  if (!session || session.user.role !== "OWNER") {
    redirect(`/${locale}/login`);
  }

  if (!session.user.isVerified) {
    redirect(`/${locale}/verify-otp?email=${encodeURIComponent(session.user.email ?? "")}`);
  }

  const [hallCount, user] = await Promise.all([
    prisma.hall.count({ where: { ownerId: session.user.id } }),
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { firstName: true, lastName: true, image: true },
    }),
  ]);

  return (
    <div className="flex min-h-screen">
      <OwnerSidebar
        hasHalls={hallCount > 0}
        user={user ?? { firstName: "Egasi", lastName: "", image: null }}
      />
      <main className="flex-1 bg-gray-50 p-8 overflow-auto">{children}</main>
    </div>
  );
}
