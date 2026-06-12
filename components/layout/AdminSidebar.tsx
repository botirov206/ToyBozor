"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { signOut } from "next-auth/react";
import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Building02Icon,
  DashboardSquare01Icon,
  UserGroup02Icon,
  CalendarCheckIn01Icon,
  Logout01Icon,
  ChevronUpIcon,
  AccountSetting01Icon,
  Home01Icon,
} from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

interface AdminSidebarProps {
  user: { firstName: string; lastName: string; image?: string | null };
}

export default function AdminSidebar({ user }: AdminSidebarProps) {
  const t = useTranslations("admin");
  const locale = useLocale();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { href: `/${locale}/admin`, label: t("dashboard"), icon: DashboardSquare01Icon, exact: true },
    { href: `/${locale}/admin/halls`, label: t("halls"), icon: Building02Icon },
    { href: `/${locale}/admin/owners`, label: t("owners"), icon: UserGroup02Icon },
    { href: `/${locale}/admin/bookings`, label: t("bookings"), icon: CalendarCheckIn01Icon },
  ];

  const name = `${user.firstName} ${user.lastName}`;
  const avatarUrl = user.image ?? `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(name)}`;

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-screen sticky top-0">
      <div className="p-5 border-b border-gray-200">
        <Link href={`/${locale}/admin`} className="flex items-center gap-2 font-bold text-xl text-rose-600">
          <HugeiconsIcon icon={Building02Icon} size={24} color="currentColor" />
          ToyBozor
        </Link>
        <p className="text-xs text-gray-400 mt-1">Admin Panel</p>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {links.map((link) => {
          const active = link.exact
            ? pathname === link.href
            : pathname.startsWith(link.href) && link.href !== `/${locale}/admin`;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                active
                  ? "bg-rose-50 text-rose-600"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              <HugeiconsIcon icon={link.icon} size={16} color="currentColor" />
              {link.label}
            </Link>
          );
        })}
      </nav>

      {/* Profile card */}
      <div className="p-4 border-t border-gray-200 relative">
        {menuOpen && (
          <div className="absolute bottom-full left-3 right-3 mb-1 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden z-50">
            <Link
              href={`/${locale}/settings`}
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <HugeiconsIcon icon={AccountSetting01Icon} size={16} color="currentColor" />
              Sozlamalar
            </Link>
            <Link
              href={`/${locale}`}
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <HugeiconsIcon icon={Home01Icon} size={16} color="currentColor" />
              Bosh sahifa
            </Link>
            <button
              onClick={() => signOut({ callbackUrl: `/${locale}/login` })}
              className="flex items-center gap-2 px-4 py-3 text-sm text-red-500 hover:bg-red-50 transition-colors w-full text-left"
            >
              <HugeiconsIcon icon={Logout01Icon} size={16} color="currentColor" />
              Chiqish
            </button>
          </div>
        )}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex items-center gap-3 w-full p-2 rounded-xl hover:bg-gray-50 transition-colors"
        >
          <img
            src={avatarUrl}
            alt={name}
            className="w-9 h-9 rounded-full object-cover ring-2 ring-rose-100"
          />
          <div className="flex-1 text-left min-w-0">
            <p className="text-sm font-semibold text-gray-900 truncate">{name}</p>
            <p className="text-xs text-gray-400">Admin</p>
          </div>
          <HugeiconsIcon
            icon={ChevronUpIcon}
            size={16}
            color="currentColor"
            className={cn("text-gray-400 transition-transform", menuOpen ? "" : "rotate-180")}
          />
        </button>
      </div>
    </aside>
  );
}
