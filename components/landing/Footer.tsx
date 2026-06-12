import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { Building02Icon } from "@hugeicons/core-free-icons";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-gray-400">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 text-rose-500 font-bold text-xl mb-3">
              <HugeiconsIcon icon={Building02Icon} size={22} color="currentColor" />
              ToyBozor
            </div>
            <p className="text-sm leading-relaxed">
              Toshkentdagi eng yaxshi to&apos;yxonalarni onlayn bron qiling.
              Qulay, tez va ishonchli.
            </p>
          </div>

          {/* Links */}
          <div>
            <h3 className="text-gray-200 font-semibold mb-3 text-sm">Sayt bo&apos;limlari</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/uz" className="hover:text-white transition-colors">Bosh sahifa</Link></li>
              <li><Link href="/uz/halls" className="hover:text-white transition-colors">To&apos;yxonalar</Link></li>
              <li><Link href="/uz/login" className="hover:text-white transition-colors">Kirish</Link></li>
              <li><Link href="/uz/register" className="hover:text-white transition-colors">Ro&apos;yxatdan o&apos;tish</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-gray-200 font-semibold mb-3 text-sm">Aloqa</h3>
            <ul className="space-y-2 text-sm">
              <li>📧 info@toybozor.uz</li>
              <li>📞 +998 71 123-45-67</li>
              <li>📍 Toshkent, O&apos;zbekiston</li>
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between text-xs">
          <span>© {year} ToyBozor. Barcha huquqlar himoyalangan.</span>
          <span>Toshkent, O&apos;zbekiston</span>
        </div>
      </div>
    </footer>
  );
}
