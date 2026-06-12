"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkCircle01Icon, Cancel01Icon, PencilEdit01Icon, Delete02Icon } from "@hugeicons/core-free-icons";
import ConfirmDialog from "@/components/shared/ConfirmDialog";

interface AdminHallActionsProps {
  hall: { id: string; status: string };
  locale: string;
}

export default function AdminHallActions({ hall, locale }: AdminHallActionsProps) {
  const router = useRouter();
  const [confirmReject, setConfirmReject] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const approve = async () => {
    const res = await fetch(`/api/halls/${hall.id}/approve`, { method: "PATCH" });
    if (res.ok) {
      toast.success("Tasdiqlandi");
      router.refresh();
    } else {
      toast.error("Xatolik");
    }
  };

  const reject = async () => {
    const res = await fetch(`/api/halls/${hall.id}/reject`, { method: "PATCH" });
    if (res.ok) {
      toast.success("Rad etildi");
      router.refresh();
    } else {
      toast.error("Xatolik");
    }
    setConfirmReject(false);
  };

  const deleteHall = async () => {
    const res = await fetch(`/api/halls/${hall.id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("O'chirildi");
      router.refresh();
    } else {
      toast.error("Xatolik");
    }
    setConfirmDelete(false);
  };

  return (
    <>
      <div className="flex items-center gap-2">
        {hall.status === "PENDING" && (
          <>
            <button
              onClick={approve}
              title="Tasdiqlash"
              className="p-1.5 text-green-600 hover:bg-green-50 rounded transition-colors"
            >
              <HugeiconsIcon icon={CheckmarkCircle01Icon} size={16} color="currentColor" />
            </button>
            <button
              onClick={() => setConfirmReject(true)}
              title="Rad etish"
              className="p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors"
            >
              <HugeiconsIcon icon={Cancel01Icon} size={16} color="currentColor" />
            </button>
          </>
        )}
        <Link
          href={`/${locale}/admin/halls/${hall.id}/edit`}
          title="Tahrirlash"
          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
        >
          <HugeiconsIcon icon={PencilEdit01Icon} size={16} color="currentColor" />
        </Link>
        <button
          onClick={() => setConfirmDelete(true)}
          title="O'chirish"
          className="p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors"
        >
          <HugeiconsIcon icon={Delete02Icon} size={16} color="currentColor" />
        </button>
      </div>

      <ConfirmDialog
        open={confirmReject}
        message="To'yxonani rad etishni tasdiqlaysizmi?"
        confirmLabel="Rad etish"
        onConfirm={reject}
        onCancel={() => setConfirmReject(false)}
      />
      <ConfirmDialog
        open={confirmDelete}
        message="To'yxonani o'chirishni tasdiqlaysizmi? Bu amal qaytarib bo'lmaydi."
        confirmLabel="O'chirish"
        onConfirm={deleteHall}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  );
}
