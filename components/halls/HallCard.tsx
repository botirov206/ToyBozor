"use client";

import Link from "next/link";
import Image from "next/image";
import { useTranslations, useLocale } from "next-intl";
import { HugeiconsIcon } from "@hugeicons/react";
import { Location01Icon, UserGroup02Icon, BanknoteIcon } from "@hugeicons/core-free-icons";
import { formatPrice } from "@/lib/utils";
import type { Hall, District, HallPhoto, Booking } from "@prisma/client";

type HallCardProps = {
  hall: Hall & {
    district: District;
    photos: HallPhoto[];
    bookings: Pick<Booking, "date" | "status">[];
  };
};

export default function HallCard({ hall }: HallCardProps) {
  const t = useTranslations("hall");
  const locale = useLocale();
  const cover = hall.photos[0]?.url ?? "https://placehold.co/800x500/e2e8f0/64748b?text=No+Photo";

  return (
    <Link
      href={`/${locale}/halls/${hall.id}`}
      className="group bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
    >
      <div className="relative h-48 overflow-hidden">
        <Image
          src={cover}
          alt={hall.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>
      <div className="p-4 space-y-3">
        <h3 className="font-semibold text-gray-900 text-lg line-clamp-1">{hall.name}</h3>

        <div className="flex items-center gap-1 text-sm text-gray-500">
          <HugeiconsIcon icon={Location01Icon} size={16} color="#fb7185" />
          <span>{hall.district.name}</span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-1 text-gray-500">
            <HugeiconsIcon icon={UserGroup02Icon} size={16} color="#fb7185" />
            <span>
              {hall.capacity} {t("seats")}
            </span>
          </div>
          <div className="flex items-center gap-1 font-semibold text-rose-600">
            <HugeiconsIcon icon={BanknoteIcon} size={16} color="currentColor" />
            <span>{formatPrice(hall.pricePerSeat)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
