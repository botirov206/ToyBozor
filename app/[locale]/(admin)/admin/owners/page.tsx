import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { HugeiconsIcon } from "@hugeicons/react";
import { PlusSignCircleIcon, CheckmarkCircle01Icon, Cancel01Icon } from "@hugeicons/core-free-icons";
import AssignOwnerButton from "@/components/halls/AssignOwnerButton";

export default async function AdminOwnersPage() {
  const t = await getTranslations("admin");
  const locale = await getLocale();

  const [owners, unassignedHalls] = await Promise.all([
    prisma.user.findMany({
      where: { role: "OWNER" },
      include: { ownedHalls: { select: { id: true, name: true, status: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.hall.findMany({ where: { ownerId: null }, select: { id: true, name: true } }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{t("owners")}</h1>
        <Link
          href={`/${locale}/admin/owners/new`}
          className="flex items-center gap-2 bg-rose-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-rose-700 transition-colors"
        >
          <HugeiconsIcon icon={PlusSignCircleIcon} size={16} color="currentColor" />
          {t("addOwner")}
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Ism Familiya</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Email</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">To&apos;yxonalari</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Tasdiqlangan</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Biriktirish</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {owners.map((owner) => (
              <tr key={owner.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-medium text-gray-900">
                  {owner.firstName} {owner.lastName}
                </td>
                <td className="px-4 py-3 text-gray-500">{owner.email}</td>
                <td className="px-4 py-3 text-gray-500">
                  {owner.ownedHalls.length > 0
                    ? owner.ownedHalls.map((h) => h.name).join(", ")
                    : "—"}
                </td>
                <td className="px-4 py-3">
                  {owner.isVerified ? (
                    <HugeiconsIcon icon={CheckmarkCircle01Icon} size={16} color="#22c55e" />
                  ) : (
                    <HugeiconsIcon icon={Cancel01Icon} size={16} color="#f87171" />
                  )}
                </td>
                <td className="px-4 py-3">
                  <AssignOwnerButton ownerId={owner.id} halls={unassignedHalls} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {owners.length === 0 && (
          <div className="text-center py-12 text-gray-400">Egasi topilmadi</div>
        )}
      </div>
    </div>
  );
}
