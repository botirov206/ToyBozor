"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import ImageUpload from "@/components/shared/ImageUpload";
import ServiceFields from "@/components/halls/ServiceFields";
import type { District, Hall, Singer, KarnayService, MenuItem, Car, HallPhoto } from "@prisma/client";

type HallFormData = {
  name: string;
  districtId: string;
  address: string;
  capacity: number;
  pricePerSeat: number;
  phone: string;
  photos: string[];
  singers: { name: string; price: number; photo: string }[];
  karnay: { available: boolean; price?: number };
  menuItems: { name: string; photo: string }[];
  cars: { brand: string; price: number; photo: string }[];
};

type ExistingHall = Hall & {
  photos: HallPhoto[];
  singers: Singer[];
  karnay: KarnayService | null;
  menuItems: MenuItem[];
  cars: Car[];
};

interface HallFormProps {
  districts: District[];
  existing?: ExistingHall;
  redirectTo?: string;
}

export default function HallForm({ districts, existing, redirectTo }: HallFormProps) {
  const locale = useLocale();
  const router = useRouter();

  const [form, setForm] = useState<HallFormData>({
    name: existing?.name ?? "",
    districtId: existing?.districtId ?? "",
    address: existing?.address ?? "",
    capacity: existing?.capacity ?? 100,
    pricePerSeat: existing?.pricePerSeat ?? 100000,
    phone: existing?.phone ?? "",
    photos: existing?.photos.map((p) => p.url) ?? [],
    singers: existing?.singers ?? [],
    karnay: existing?.karnay
      ? { available: existing.karnay.available, price: existing.karnay.price ?? undefined }
      : { available: false },
    menuItems: existing?.menuItems ?? [],
    cars: existing?.cars ?? [],
  });

  const [loading, setLoading] = useState(false);

  const set = <K extends keyof HallFormData>(key: K, value: HallFormData[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.photos.length) return toast.error("Kamida 1 ta surat yuklang");

    setLoading(true);
    try {
      const method = existing ? "PUT" : "POST";
      const url = existing ? `/api/halls/${existing.id}` : "/api/halls";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Xatolik");
      }

      toast.success(existing ? "Saqlandi" : "To'yxona yaratildi");
      router.push(redirectTo ?? `/${locale}/admin/halls`);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Xatolik");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
      {/* Basic fields */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        <h2 className="font-semibold text-gray-900">Asosiy ma&apos;lumotlar</h2>

        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="text-sm font-medium text-gray-700 block mb-1">To&apos;yxona nomi *</label>
            <input
              required
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Rayon *</label>
            <select
              required
              value={form.districtId}
              onChange={(e) => set("districtId", e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
            >
              <option value="">Rayon tanlang</option>
              {districts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Telefon *</label>
            <input
              required
              value={form.phone}
              onChange={(e) => set("phone", e.target.value)}
              placeholder="+998 71 123 45 67"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
            />
          </div>

          <div className="col-span-2">
            <label className="text-sm font-medium text-gray-700 block mb-1">Manzil *</label>
            <input
              required
              value={form.address}
              onChange={(e) => set("address", e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Sig&apos;im (o&apos;rindiqlar) *</label>
            <input
              required
              type="text"
              inputMode="numeric"
              value={form.capacity === 0 ? "" : String(form.capacity)}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, "");
                set("capacity", v === "" ? 0 : parseInt(v, 10));
              }}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Narx (1 o&apos;rindiq, so&apos;m) *</label>
            <input
              required
              type="text"
              inputMode="numeric"
              value={form.pricePerSeat === 0 ? "" : String(form.pricePerSeat)}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, "");
                set("pricePerSeat", v === "" ? 0 : parseInt(v, 10));
              }}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
            />
          </div>
        </div>
      </div>

      {/* Photos */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <ImageUpload
          value={form.photos}
          onChange={(urls) => set("photos", urls)}
          folder="halls"
          label="To'yxona suratlari *"
        />
      </div>

      {/* Services */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <ServiceFields
          singers={form.singers}
          onSingersChange={(v) => set("singers", v)}
          karnay={form.karnay}
          onKarnayChange={(v) => set("karnay", v)}
          menuItems={form.menuItems}
          onMenuChange={(v) => set("menuItems", v)}
          cars={form.cars}
          onCarsChange={(v) => set("cars", v)}
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="bg-rose-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-rose-700 transition-colors disabled:opacity-50"
      >
        {loading ? "Saqlanmoqda..." : existing ? "Saqlash" : "Yaratish"}
      </button>
    </form>
  );
}
