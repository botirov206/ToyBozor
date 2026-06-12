"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon, Location01Icon, UserGroup02Icon } from "@hugeicons/core-free-icons";
import type { District } from "@prisma/client";

export default function HeroSection({ districts }: { districts: District[] }) {
  const locale = useLocale();
  const router = useRouter();
  const [districtId, setDistrictId] = useState("");
  const [guests, setGuests] = useState("");

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (districtId) params.set("districtId", districtId);
    if (guests) params.set("minCapacity", guests);
    router.push(`/${locale}/halls?${params.toString()}`);
  };

  return (
    <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden">
      {/* Background with gradient fallback — replace '/hero-wedding.jpg' with a real photo */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-gradient-to-br from-rose-900 via-rose-700 to-rose-500"
        style={{ backgroundImage: "url('/hero-wedding.jpg')" }}
      />
      <div className="absolute inset-0 bg-black/50" />

      <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-white text-sm font-medium px-4 py-1.5 rounded-full mb-6 backdrop-blur-sm">
          <span className="w-2 h-2 bg-rose-400 rounded-full animate-pulse" />
          Onlayn bron qilish platformasi
        </div>

        <h1 className="text-5xl sm:text-6xl font-black text-white leading-tight mb-4 drop-shadow-lg">
          Orzuingizdagi to&apos;y uchun{" "}
          <span className="text-rose-400">mukammal joy</span>
        </h1>
        <p className="text-xl text-white/80 mb-10 max-w-2xl mx-auto">
          Toshkentdagi eng yaxshi to&apos;yxonalarni oson toping va onlayn bron qiling
        </p>

        {/* Search card */}
        <div className="bg-white rounded-2xl shadow-2xl p-3 flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto">
          <div className="flex items-center gap-2 flex-1 px-4 py-2 bg-gray-50 rounded-xl">
            <HugeiconsIcon icon={Location01Icon} size={20} color="#fb7185" />
            <select
              value={districtId}
              onChange={(e) => setDistrictId(e.target.value)}
              className="w-full bg-transparent text-sm text-gray-700 outline-none"
            >
              <option value="">Barcha rayonlar</option>
              {districts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-xl sm:w-44">
            <HugeiconsIcon icon={UserGroup02Icon} size={20} color="#fb7185" />
            <input
              type="text"
              inputMode="numeric"
              value={guests}
              onChange={(e) => setGuests(e.target.value.replace(/\D/g, ""))}
              placeholder="Mehmonlar soni"
              className="w-full bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400"
            />
          </div>

          <button
            onClick={handleSearch}
            className="flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
          >
            <HugeiconsIcon icon={Search01Icon} size={16} color="currentColor" />
            Qidirish
          </button>
        </div>

        <div className="flex items-center justify-center gap-3 mt-8 flex-wrap">
          {["500+ muvaffaqiyatli to'y", "Toshkentning 20+ rayoni", "Bepul bron qilish"].map((chip) => (
            <span key={chip} className="bg-white/15 border border-white/20 text-white text-xs px-3 py-1.5 rounded-full backdrop-blur-sm">
              ✓ {chip}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
