"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface AssignOwnerButtonProps {
  ownerId: string;
  halls: { id: string; name: string }[];
}

export default function AssignOwnerButton({ ownerId, halls }: AssignOwnerButtonProps) {
  const [hallId, setHallId] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  if (halls.length === 0) return <span className="text-xs text-gray-400">Bo&apos;sh to&apos;yxona yo&apos;q</span>;

  const assign = async () => {
    if (!hallId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/owners/${ownerId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hallId }),
      });
      if (!res.ok) throw new Error("Xatolik");
      toast.success("Biriktirildi");
      router.refresh();
    } catch {
      toast.error("Xatolik");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <select
        value={hallId}
        onChange={(e) => setHallId(e.target.value)}
        className="text-xs border border-gray-200 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-rose-300"
      >
        <option value="">Tanlang</option>
        {halls.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
      </select>
      <button
        onClick={assign}
        disabled={!hallId || loading}
        className="text-xs bg-rose-600 text-white px-2 py-1 rounded hover:bg-rose-700 disabled:opacity-50 transition-colors"
      >
        Biriktir
      </button>
    </div>
  );
}
