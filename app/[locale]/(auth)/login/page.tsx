"use client";

import { useState } from "react";
import { signIn, getSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { Building02Icon, ArrowLeft01Icon } from "@hugeicons/core-free-icons";

export default function LoginPage() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? `/${locale}`;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        toast.error("Email yoki parol noto'g'ri");
        return;
      }

      const session = await getSession();
      const role = session?.user.role;
      const twoFactorEnabled = session?.user.twoFactorEnabled;

      const destination =
        role === "ADMIN" ? `/${locale}/admin` :
        role === "OWNER" ? `/${locale}/owner` :
        callbackUrl;

      const needsOtp = role === "ADMIN" || role === "OWNER" || twoFactorEnabled;

      if (needsOtp) {
        const res = await fetch("/api/auth/otp/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        if (!res.ok) toast.error("OTP yuborishda xatolik");
        router.push(
          `/${locale}/verify-otp?email=${encodeURIComponent(email)}&callbackUrl=${encodeURIComponent(destination)}`
        );
        return;
      }

      router.push(destination);
      router.refresh();
    } catch {
      toast.error("Xatolik yuz berdi");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 relative">
      {/* Back button */}
      <Link
        href={`/${locale}`}
        className="absolute top-6 left-6 flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 transition-colors"
      >
        <HugeiconsIcon icon={ArrowLeft01Icon} size={18} color="currentColor" />
        Orqaga
      </Link>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-3">
            <HugeiconsIcon icon={Building02Icon} size={40} color="#e11d48" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">ToyBozor</h1>
          <p className="text-gray-500 text-sm mt-1">{t("login")}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">{t("email")}</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@example.com"
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">{t("password")}</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-rose-600 text-white py-2.5 rounded-lg font-semibold hover:bg-rose-700 transition-colors disabled:opacity-50"
          >
            {loading ? "..." : t("login")}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Hisobingiz yo&apos;qmi?{" "}
          <Link href={`/${locale}/register`} className="text-rose-600 hover:underline font-medium">
            Ro&apos;yxatdan o&apos;tish
          </Link>
        </p>
      </div>
    </div>
  );
}
