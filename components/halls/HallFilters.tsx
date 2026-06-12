"use client";

import { useTranslations } from "next-intl";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon, FilterIcon } from "@hugeicons/core-free-icons";
import { useCallback, useState } from "react";
import type { District } from "@prisma/client";

interface HallFiltersProps {
  districts: District[];
  showStatus?: boolean;
}

export default function HallFilters({ districts, showStatus = false }: HallFiltersProps) {
  const t = useTranslations();
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  const [search, setSearch] = useState(sp.get("search") ?? "");

  const update = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(sp.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      router.push(`${pathname}?${params.toString()}`);
    },
    [sp, pathname, router]
  );

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-wrap gap-3 items-center">
      {/* Search */}
      <div className="relative flex-1 min-w-48">
        <HugeiconsIcon icon={Search01Icon} size={16} color="#9ca3af" className="absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && update("search", search)}
          placeholder={t("home.search")}
          className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-300"
        />
      </div>

      {/* District filter */}
      <select
        defaultValue={sp.get("districtId") ?? ""}
        onChange={(e) => update("districtId", e.target.value)}
        className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-300"
      >
        <option value="">{t("filters.district")}: {t("filters.all")}</option>
        {districts.map((d) => (
          <option key={d.id} value={d.id}>
            {d.name}
          </option>
        ))}
      </select>

      {/* Sort by price */}
      <select
        defaultValue={`${sp.get("sortBy") ?? "createdAt"}-${sp.get("order") ?? "desc"}`}
        onChange={(e) => {
          const [sortBy, order] = e.target.value.split("-");
          const params = new URLSearchParams(sp.toString());
          params.set("sortBy", sortBy);
          params.set("order", order);
          router.push(`${pathname}?${params.toString()}`);
        }}
        className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-300"
      >
        <option value="createdAt-desc">{t("filters.price")}: —</option>
        <option value="pricePerSeat-asc">{t("filters.price")}: {t("filters.ascending")}</option>
        <option value="pricePerSeat-desc">{t("filters.price")}: {t("filters.descending")}</option>
        <option value="capacity-asc">{t("filters.capacity")}: {t("filters.ascending")}</option>
        <option value="capacity-desc">{t("filters.capacity")}: {t("filters.descending")}</option>
      </select>

      {/* Status filter — admin only */}
      {showStatus && (
        <select
          defaultValue={sp.get("status") ?? ""}
          onChange={(e) => update("status", e.target.value)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-300"
        >
          <option value="">{t("filters.status")}: {t("filters.all")}</option>
          <option value="APPROVED">{t("admin.approved")}</option>
          <option value="PENDING">{t("admin.pending")}</option>
          <option value="REJECTED">{t("admin.rejected")}</option>
        </select>
      )}

      <div className="flex items-center gap-1 text-sm text-gray-400">
        <HugeiconsIcon icon={FilterIcon} size={16} color="currentColor" />
        {t("home.filter")}
      </div>
    </div>
  );
}
