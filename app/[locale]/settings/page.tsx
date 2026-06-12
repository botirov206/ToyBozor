"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";

export default function SettingsPage() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const locale = useLocale();

  const [enabled, setEnabled] = useState(false);
  const [saving, setSaving] = useState(false);

  const role = session?.user.role;
  // ADMIN and OWNER always have 2FA — toggle is locked for them
  const isMandatory = role === "ADMIN" || role === "OWNER";

  // Only seed from session on first mount — local state is source of truth after that
  const [seeded, setSeeded] = useState(false);
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push(`/${locale}/login`);
    }
    if (session && !seeded) {
      setEnabled(isMandatory ? true : (session.user.twoFactorEnabled ?? false));
      setSeeded(true);
    }
  }, [session, status, router, locale, isMandatory, seeded]);

  const toggle = async () => {
    if (isMandatory) return;
    const next = !enabled;
    setSaving(true);
    try {
      const res = await fetch("/api/user/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ twoFactorEnabled: next }),
      });
      if (!res.ok) throw new Error();

      setEnabled(next);
      await update();
      toast.success(next ? "2FA yoqildi" : "2FA o'chirildi");
    } catch {
      toast.error("Xatolik yuz berdi");
    } finally {
      setSaving(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-rose-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="max-w-lg mx-auto">
        <Link
          href={`/${locale}`}
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 mb-6"
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} size={16} color="currentColor" />
          Orqaga
        </Link>

        <h1 className="text-2xl font-bold text-gray-900 mb-1">Sozlamalar</h1>
        <p className="text-sm text-gray-500 mb-8">{session?.user.email}</p>

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm divide-y divide-gray-100">
          {/* 2FA row */}
          <div className="flex items-start gap-4 p-5">
            <div className={`mt-0.5 p-2 rounded-xl ${enabled ? "bg-rose-50" : "bg-gray-100"}`}>
              <span className={`text-xl ${enabled ? "text-rose-600" : "text-gray-400"}`}>
                {enabled ? "🛡️" : "🔓"}
              </span>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="font-semibold text-gray-900 text-sm">Ikki bosqichli tasdiqlash (2FA)</p>
                {isMandatory && (
                  <span className="text-[10px] font-semibold bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded-full uppercase tracking-wide">
                    Majburiy
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                {isMandatory
                  ? "Admin va egalar uchun 2FA majburiy — o'chirib bo'lmaydi."
                  : "Yoqilganda, har safar login qilganingizda emailingizga bir martalik kod yuboriladi."}
              </p>
            </div>

            {/* Toggle switch */}
            <button
              onClick={toggle}
              disabled={saving || isMandatory}
              aria-checked={enabled}
              role="switch"
              title={isMandatory ? "Bu rol uchun 2FA majburiy" : undefined}
              className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500
                ${isMandatory ? "cursor-not-allowed opacity-70" : "cursor-pointer"}
                ${enabled ? "bg-rose-600" : "bg-gray-200"}`}
            >
              <span
                className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm ring-0 transition-transform duration-200
                  ${enabled ? "translate-x-5" : "translate-x-0"}`}
              />
            </button>
          </div>
        </div>

        <p className="text-xs text-gray-400 text-center mt-6">
          2FA yoqilsa, Resend orqali emailingizga OTP kod yuboriladi.
        </p>
      </div>
    </div>
  );
}
