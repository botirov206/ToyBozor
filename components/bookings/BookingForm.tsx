"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { formatPrice, calculateAdvancePayment } from "@/lib/utils";
import HallCalendar from "@/components/halls/HallCalendar";
import type { Hall, Singer, KarnayService, Car, BookingStatus } from "@prisma/client";

type BookingFormHall = Hall & {
  singers: Singer[];
  karnay: KarnayService | null;
  cars: Car[];
  bookings: { date: Date; status: BookingStatus }[];
};

type SelectedService = {
  serviceType: "SINGER" | "KARNAY" | "CAR";
  serviceId: string;
  price: number;
  label: string;
};

export default function BookingForm({ hall }: { hall: BookingFormHall }) {
  const t = useTranslations("booking");
  const tAuth = useTranslations("auth");
  const { data: session } = useSession();

  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [guestCount, setGuestCount] = useState(50);
  const [selectedServices, setSelectedServices] = useState<SelectedService[]>([]);
  const [guestUser, setGuestUser] = useState({ firstName: "", lastName: "", phone: "", password: "" });
  const [loading, setLoading] = useState(false);

  const basePrice = guestCount * hall.pricePerSeat;
  const servicesTotal = selectedServices.reduce((s, sv) => s + sv.price, 0);
  const totalPrice = basePrice + servicesTotal;
  const advance = calculateAdvancePayment(totalPrice);

  const toggleService = (svc: SelectedService) => {
    setSelectedServices((prev) =>
      prev.find((s) => s.serviceId === svc.serviceId)
        ? prev.filter((s) => s.serviceId !== svc.serviceId)
        : [...prev, svc]
    );
  };

  const isSelected = (id: string) => selectedServices.some((s) => s.serviceId === id);

  const handleSubmit = async () => {
    if (!selectedDate) return toast.error("Sanani tanlang");
    if (guestCount < 1) return toast.error("Mehmonlar soni kerak");

    setLoading(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hallId: hall.id,
          date: selectedDate.toISOString(),
          guestCount,
          services: selectedServices.map(({ label: _, ...s }) => s),
          ...(!session && { guestUser }),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Xatolik");
      }

      toast.success(t("paySuccess"));
      setSelectedDate(null);
      setSelectedServices([]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Xatolik");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-5">
      <h2 className="font-semibold text-lg text-gray-900">{t("title")}</h2>

      {/* Calendar inline */}
      <HallCalendar
        bookings={hall.bookings}
        onSelectDate={setSelectedDate}
        selectedDate={selectedDate}
      />

      {selectedDate && (
        <>
          {/* Guest count */}
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">{t("guestCount")}</label>
            <input
              type="number"
              min={1}
              max={hall.capacity}
              value={guestCount}
              onChange={(e) => setGuestCount(Number(e.target.value))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
            />
          </div>

          {/* Services */}
          {(hall.singers.length > 0 || hall.karnay?.available || hall.cars.length > 0) && (
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">{t("services")}</label>
              <div className="space-y-2">
                {hall.singers.map((s) => (
                  <label key={s.id} className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isSelected(s.id)}
                      onChange={() => toggleService({ serviceType: "SINGER", serviceId: s.id, price: s.price, label: s.name })}
                      className="accent-rose-500"
                    />
                    <span>{s.name}</span>
                    <span className="ml-auto text-rose-600 font-medium">{formatPrice(s.price)}</span>
                  </label>
                ))}
                {hall.karnay?.available && (
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isSelected(hall.karnay.id)}
                      onChange={() =>
                        toggleService({
                          serviceType: "KARNAY",
                          serviceId: hall.karnay!.id,
                          price: hall.karnay!.price ?? 0,
                          label: "Karnay-surnay",
                        })
                      }
                      className="accent-rose-500"
                    />
                    <span>Karnay-surnay</span>
                    <span className="ml-auto text-rose-600 font-medium">{formatPrice(hall.karnay.price ?? 0)}</span>
                  </label>
                )}
                {hall.cars.map((c) => (
                  <label key={c.id} className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isSelected(c.id)}
                      onChange={() => toggleService({ serviceType: "CAR", serviceId: c.id, price: c.price, label: c.brand })}
                      className="accent-rose-500"
                    />
                    <span>{c.brand}</span>
                    <span className="ml-auto text-rose-600 font-medium">{formatPrice(c.price)}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Guest registration (if not logged in) */}
          {!session && (
            <div className="border-t pt-4 space-y-3">
              <p className="text-sm text-gray-500">{tAuth("loginRequired")}</p>
              <div className="grid grid-cols-2 gap-2">
                <input
                  placeholder={tAuth("firstName")}
                  value={guestUser.firstName}
                  onChange={(e) => setGuestUser((p) => ({ ...p, firstName: e.target.value }))}
                  className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
                />
                <input
                  placeholder={tAuth("lastName")}
                  value={guestUser.lastName}
                  onChange={(e) => setGuestUser((p) => ({ ...p, lastName: e.target.value }))}
                  className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
                />
                <input
                  placeholder={tAuth("phone")}
                  value={guestUser.phone}
                  onChange={(e) => setGuestUser((p) => ({ ...p, phone: e.target.value }))}
                  className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
                />
                <input
                  type="password"
                  placeholder={tAuth("password")}
                  value={guestUser.password}
                  onChange={(e) => setGuestUser((p) => ({ ...p, password: e.target.value }))}
                  className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
                />
              </div>
            </div>
          )}

          {/* Price summary */}
          <div className="bg-rose-50 rounded-lg p-4 space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>{guestCount} × {formatPrice(hall.pricePerSeat)}</span>
              <span>{formatPrice(basePrice)}</span>
            </div>
            {selectedServices.map((s) => (
              <div key={s.serviceId} className="flex justify-between text-gray-600">
                <span>{s.label}</span>
                <span>{formatPrice(s.price)}</span>
              </div>
            ))}
            <div className="flex justify-between font-semibold text-gray-900 border-t pt-2">
              <span>{t("total")}</span>
              <span>{formatPrice(totalPrice)}</span>
            </div>
            <div className="flex justify-between text-rose-600 font-semibold">
              <span>{t("advance")}</span>
              <span>{formatPrice(advance)}</span>
            </div>
          </div>

          {/* Pay button */}
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-rose-600 text-white py-3 rounded-xl font-semibold hover:bg-rose-700 transition-colors disabled:opacity-50"
          >
            {loading ? "..." : t("pay")}
          </button>
        </>
      )}
    </div>
  );
}
