import { prisma } from "@/lib/prisma";
import HallForm from "@/components/halls/HallForm";
import { getLocale } from "next-intl/server";

export default async function OwnerRegisterHallPage() {
  const locale = await getLocale();
  const districts = await prisma.district.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">To&apos;yxona ro&apos;yxatdan o&apos;tkazish</h1>
        <p className="text-sm text-amber-600 mt-1">
          So&apos;rov yuborilgandan keyin admin tasdiqlashini kuting.
        </p>
      </div>
      <HallForm districts={districts} redirectTo={`/${locale}/owner`} />
    </div>
  );
}
