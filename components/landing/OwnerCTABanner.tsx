import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { Building02Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";

export default function OwnerCTABanner({
  showCTA,
  locale,
}: {
  showCTA: boolean;
  locale: string;
}) {
  if (!showCTA) return null;

  return (
    <section className="py-20 px-4 bg-white">
      <div className="max-w-5xl mx-auto">
        <div className="bg-gradient-to-br from-rose-600 to-pink-600 rounded-3xl px-8 py-14 text-center text-white relative overflow-hidden">
          {/* Decorative circle */}
          <div className="absolute -top-16 -right-16 w-64 h-64 bg-white/10 rounded-full" />
          <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-white/10 rounded-full" />

          <div className="relative z-10">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-2xl mb-6">
              <HugeiconsIcon icon={Building02Icon} size={32} color="white" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-black mb-4">
              To&apos;yxona egasimisiz?
            </h2>
            <p className="text-rose-100 text-lg mb-8 max-w-xl mx-auto">
              Platformamizga qo&apos;shiling va minglab mijozlarga to&apos;yxonangizni tanishtiring.
              Bron qilishni boshqarish endi ancha oson.
            </p>
            <Link
              href={`/${locale}/owner/halls/new`}
              className="inline-flex items-center gap-2 bg-white text-rose-600 font-bold px-8 py-4 rounded-xl hover:bg-rose-50 transition-colors text-sm"
            >
              Platformaga qo&apos;shilish
              <HugeiconsIcon icon={ArrowRight01Icon} size={16} color="currentColor" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
