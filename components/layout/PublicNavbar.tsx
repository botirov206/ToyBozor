"use client";

import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Building02Icon, DashboardSquare01Icon, Login01Icon } from "@hugeicons/core-free-icons";

export default function PublicNavbar() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = useSession();

  const switchLocale = (newLocale: string) => {
    const segments = pathname.split("/");
    segments[1] = newLocale;
    router.push(segments.join("/"));
  };

  const dashboardHref =
    session?.user.role === "ADMIN"
      ? `/${locale}/admin`
      : session?.user.role === "OWNER"
        ? `/${locale}/owner`
        : `/${locale}/bookings`;

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href={`/${locale}`} className="flex items-center gap-2 font-bold text-xl text-rose-600">
          <HugeiconsIcon icon={Building02Icon} size={24} color="currentColor" />
          ToyBozor
        </Link>

        <div className="hidden sm:flex items-center gap-6">
          <Link href={`/${locale}`} className="text-sm text-gray-600 hover:text-rose-600 transition-colors font-medium">
            {t("home")}
          </Link>
          <Link href={`/${locale}/halls`} className="text-sm text-gray-600 hover:text-rose-600 transition-colors font-medium">
            {t("halls")}
          </Link>
        </div>

        <div className="flex items-center gap-3">
          {/* Locale switcher */}
          <select
            value={locale}
            onChange={(e) => switchLocale(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-rose-300 cursor-pointer"
          >
            <option value="uz">🇺🇿 O&apos;zbekcha</option>
            <option value="en">🇺🇸 English</option>
          </select>

          {session ? (
            <Link
              href={dashboardHref}
              className="flex items-center gap-1.5 text-sm bg-rose-600 text-white px-4 py-2 rounded-lg hover:bg-rose-700 transition-colors font-medium"
            >
              <HugeiconsIcon icon={DashboardSquare01Icon} size={16} color="currentColor" />
              {session.user.role === "ADMIN"
                ? t("adminPanel")
                : session.user.role === "OWNER"
                  ? t("ownerPanel")
                  : t("myBookings")}
            </Link>
          ) : (
            <Link
              href={`/${locale}/login`}
              className="flex items-center gap-1.5 text-sm bg-rose-600 text-white px-4 py-2 rounded-lg hover:bg-rose-700 transition-colors font-medium"
            >
              <HugeiconsIcon icon={Login01Icon} size={16} color="currentColor" />
              {t("login")}
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
