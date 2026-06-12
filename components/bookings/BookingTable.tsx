"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { formatDate, formatPrice } from "@/lib/utils";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import type { BookingWithRelations } from "@/types";

interface BookingTableProps {
  bookings: BookingWithRelations[];
  canCancel?: boolean;
}

export default function BookingTable({ bookings, canCancel = false }: BookingTableProps) {
  const router = useRouter();
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const cancel = async () => {
    if (!confirmId) return;
    const res = await fetch(`/api/bookings/${confirmId}/cancel`, { method: "PATCH" });
    if (res.ok) {
      toast.success("Bron bekor qilindi");
      router.refresh();
    } else {
      toast.error("Xatolik");
    }
    setConfirmId(null);
  };

  return (
    <>
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-500">ID</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">To&apos;yxona</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Rayon</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Sana</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">O&apos;rindiqlar</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Narx</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Kim</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Holat</th>
              {canCancel && <th className="px-4 py-3" />}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {bookings.map((b) => (
              <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-mono text-xs text-gray-400">{b.id.slice(0, 8)}</td>
                <td className="px-4 py-3 font-medium text-gray-900">{b.hall.name}</td>
                <td className="px-4 py-3 text-gray-500">{b.hall.district.name}</td>
                <td className="px-4 py-3 text-gray-700">{formatDate(b.date)}</td>
                <td className="px-4 py-3 text-gray-600">{b.guestCount}</td>
                <td className="px-4 py-3 text-gray-600">{formatPrice(b.totalPrice)}</td>
                <td className="px-4 py-3 text-gray-600">
                  {b.user.firstName} {b.user.lastName}
                  {b.user.phone && <div className="text-xs text-gray-400">{b.user.phone}</div>}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      b.status === "UPCOMING"
                        ? "bg-blue-100 text-blue-700"
                        : b.status === "COMPLETED"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                    }`}
                  >
                    {b.status === "UPCOMING"
                      ? "Endi bo'ladigan"
                      : b.status === "COMPLETED"
                        ? "Bo'lib o'tgan"
                        : "Bekor qilingan"}
                  </span>
                </td>
                {canCancel && (
                  <td className="px-4 py-3">
                    {b.status === "UPCOMING" && (
                      <button
                        onClick={() => setConfirmId(b.id)}
                        title="Bekor qilish"
                        className="p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors"
                      >
                        <HugeiconsIcon icon={Cancel01Icon} size={16} color="currentColor" />
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {bookings.length === 0 && (
          <div className="text-center py-12 text-gray-400">Bron topilmadi</div>
        )}
      </div>

      <ConfirmDialog
        open={confirmId !== null}
        message="Bronni bekor qilishni tasdiqlaysizmi?"
        confirmLabel="Bekor qilish"
        onConfirm={cancel}
        onCancel={() => setConfirmId(null)}
      />
    </>
  );
}
