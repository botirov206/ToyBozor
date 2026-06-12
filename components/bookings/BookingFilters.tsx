"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import type { District, Hall } from "@prisma/client";

interface BookingFiltersProps {
  districts?: District[];
  halls?: Hall[];
}

export default function BookingFilters({ districts = [], halls = [] }: BookingFiltersProps) {
  const t = useTranslations("booking");
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  const update = (key: string, value: string) => {
    const params = new URLSearchParams(sp.toString());
    if (value) params.set(key, value); else params.delete(key);
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="flex flex-wrap gap-3">
      {halls.length > 0 && (
        <select
          defaultValue={sp.get("hallId") ?? ""}
          onChange={(e) => update("hallId", e.target.value)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-300"
        >
          <option value="">Barcha to&apos;yxonalar</option>
          {halls.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
        </select>
      )}
      {districts.length > 0 && (
        <select
          defaultValue={sp.get("districtId") ?? ""}
          onChange={(e) => update("districtId", e.target.value)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-300"
        >
          <option value="">Barcha rayonlar</option>
          {districts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      )}
      <select
        defaultValue={sp.get("status") ?? ""}
        onChange={(e) => update("status", e.target.value)}
        className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-300"
      >
        <option value="">Barcha holat</option>
        <option value="UPCOMING">Endi bo&apos;ladigan</option>
        <option value="COMPLETED">Bo&apos;lib o&apos;tgan</option>
        <option value="CANCELLED">Bekor qilingan</option>
      </select>
      <select
        defaultValue={sp.get("order") ?? "asc"}
        onChange={(e) => update("order", e.target.value)}
        className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-300"
      >
        <option value="asc">Sana: o&apos;sish</option>
        <option value="desc">Sana: kamayish</option>
      </select>
    </div>
  );
}
