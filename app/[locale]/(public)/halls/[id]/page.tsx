import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import PublicNavbar from "@/components/layout/PublicNavbar";
import HallCalendar from "@/components/halls/HallCalendar";
import BookingForm from "@/components/bookings/BookingForm";
import { HugeiconsIcon } from "@hugeicons/react";
import { Location01Icon, Call02Icon, UserGroup02Icon, BanknoteIcon, MusicNote01Icon, Car01Icon, KitchenUtensilsIcon, Mic01Icon } from "@hugeicons/core-free-icons";

export default async function HallDetailPage({
  params,
}: {
  params: Promise<{ id: string; locale: string }>;
}) {
  const { id } = await params;
  const t = await getTranslations("hall");
  const tBooking = await getTranslations("booking");

  const hall = await prisma.hall.findUnique({
    where: { id, status: "APPROVED" },
    include: {
      district: true,
      photos: true,
      singers: true,
      karnay: true,
      menuItems: true,
      cars: true,
      bookings: { select: { date: true, status: true } },
    },
  });

  if (!hall) notFound();

  return (
    <>
      <PublicNavbar />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Hall info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Photo gallery */}
            <div className="grid grid-cols-3 gap-2 h-72">
              {hall.photos.slice(0, 3).map((photo, i) => (
                <div key={photo.id} className={`relative rounded-xl overflow-hidden ${i === 0 ? "col-span-2 row-span-2" : ""}`}>
                  <Image src={photo.url} alt={`${hall.name} ${i + 1}`} fill className="object-cover" />
                </div>
              ))}
            </div>

            {/* Basic info */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
              <h1 className="text-2xl font-bold text-gray-900">{hall.name}</h1>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <HugeiconsIcon icon={Location01Icon} size={16} color="#fb7185" />
                  <span>{hall.district.name} — {hall.address}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <HugeiconsIcon icon={Call02Icon} size={16} color="#fb7185" />
                  <span>{hall.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <HugeiconsIcon icon={UserGroup02Icon} size={16} color="#fb7185" />
                  <span>{hall.capacity} {t("capacity").toLowerCase()}</span>
                </div>
                <div className="flex items-center gap-2 font-semibold text-rose-600">
                  <HugeiconsIcon icon={BanknoteIcon} size={16} color="currentColor" />
                  <span>{formatPrice(hall.pricePerSeat)} / {t("pricePerSeat")}</span>
                </div>
              </div>
            </div>

            {/* Additional services */}
            {(hall.singers.length > 0 || hall.karnay?.available || hall.menuItems.length > 0 || hall.cars.length > 0) && (
              <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
                <h2 className="font-semibold text-gray-900 text-lg">{t("services")}</h2>

                {hall.singers.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
                      <HugeiconsIcon icon={Mic01Icon} size={16} color="#fb7185" />
                      {t("singers")}
                    </div>
                    <div className="flex flex-wrap gap-3">
                      {hall.singers.map((s) => (
                        <div key={s.id} className="flex items-center gap-2 bg-gray-50 rounded-lg p-2 text-sm">
                          <Image src={s.photo} alt={s.name} width={36} height={36} className="rounded-full object-cover" />
                          <div>
                            <div className="font-medium">{s.name}</div>
                            <div className="text-gray-500 text-xs">{formatPrice(s.price)}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {hall.karnay?.available && (
                  <div>
                    <div className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                      <HugeiconsIcon icon={MusicNote01Icon} size={16} color="#fb7185" />
                      {t("karnay")}
                    </div>
                    <span className="text-sm text-gray-600">{t("available")} — {formatPrice(hall.karnay.price ?? 0)}</span>
                  </div>
                )}

                {hall.menuItems.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
                      <HugeiconsIcon icon={KitchenUtensilsIcon} size={16} color="#fb7185" />
                      {t("menu")}
                    </div>
                    <div className="flex flex-wrap gap-3">
                      {hall.menuItems.map((m) => (
                        <div key={m.id} className="text-center text-xs">
                          <Image src={m.photo} alt={m.name} width={64} height={48} className="rounded-lg object-cover mb-1" />
                          <span>{m.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {hall.cars.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
                      <HugeiconsIcon icon={Car01Icon} size={16} color="#fb7185" />
                      {t("cars")}
                    </div>
                    <div className="flex flex-wrap gap-3">
                      {hall.cars.map((c) => (
                        <div key={c.id} className="text-center text-xs">
                          <Image src={c.photo} alt={c.brand} width={80} height={56} className="rounded-lg object-cover mb-1" />
                          <div className="font-medium">{c.brand}</div>
                          <div className="text-gray-500">{formatPrice(c.price)}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Calendar */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="font-semibold text-gray-900 text-lg mb-4">Bron kalendari</h2>
              <HallCalendar bookings={hall.bookings} readOnly />
            </div>
          </div>

          {/* Right: Booking form */}
          <div className="lg:col-span-1">
            <div className="sticky top-20">
              <BookingForm hall={hall} />
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
