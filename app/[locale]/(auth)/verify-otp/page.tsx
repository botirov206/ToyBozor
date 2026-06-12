"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";

export default function VerifyOTPPage() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const router = useRouter();
  const sp = useSearchParams();
  const email = sp.get("email") ?? "";
  const callbackUrl = sp.get("callbackUrl") ?? `/${locale}/owner`;

  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    if (secondsLeft <= 0) {
      setCanResend(true);
      return;
    }
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success("Tasdiqlandi!");
      router.push(callbackUrl);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Xatolik");
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    if (!canResend) return;
    await fetch("/api/auth/otp/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    toast.success("OTP qayta yuborildi");
    setSecondsLeft(60);
    setCanResend(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 relative">
      {/* Back button */}
      <Link
        href={`/${locale}/login`}
        className="absolute top-6 left-6 flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 transition-colors"
      >
        <HugeiconsIcon icon={ArrowLeft01Icon} size={18} color="currentColor" />
        Orqaga
      </Link>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 w-full max-w-sm text-center">
        <h1 className="text-xl font-bold text-gray-900 mb-2">{t("otp")}</h1>
        <p className="text-sm text-gray-500 mb-6">
          {t("otpSent")}: <strong>{email}</strong>
        </p>

        <form onSubmit={handleVerify} className="space-y-4">
          <input
            type="text"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            placeholder="● ● ● ● ● ●"
            className="w-full text-center text-2xl tracking-widest border border-gray-200 rounded-xl px-3 py-3 focus:outline-none focus:ring-2 focus:ring-rose-300 font-mono"
          />
          <button
            type="submit"
            disabled={loading || code.length !== 6}
            className="w-full bg-rose-600 text-white py-2.5 rounded-lg font-semibold hover:bg-rose-700 transition-colors disabled:opacity-50"
          >
            {loading ? "..." : t("verify")}
          </button>
        </form>

        <div className="mt-5 space-y-2">
          {!canResend && (
            <p className="text-sm text-gray-400">
              Qayta yuborish: <span className="font-mono font-semibold text-gray-600">{formatTime(secondsLeft)}</span>
            </p>
          )}
          <button
            onClick={resend}
            disabled={!canResend}
            className={`text-sm font-medium transition-colors ${
              canResend
                ? "text-rose-600 hover:underline"
                : "text-gray-300 cursor-not-allowed"
            }`}
          >
            Kodni qayta yuborish
          </button>
        </div>
      </div>
    </div>
  );
}
