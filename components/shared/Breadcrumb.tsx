import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

export default function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav className="flex items-center gap-1 text-sm text-gray-500 mb-4">
      {items.map((item, i) => {
        const isLast = i === items.length - 1;
        return (
          <span key={i} className="flex items-center gap-1">
            {i > 0 && <HugeiconsIcon icon={ArrowRight01Icon} size={14} color="#d1d5db" className="shrink-0" />}
            {isLast || !item.href ? (
              <span className={isLast ? "font-medium text-gray-900" : ""}>{item.label}</span>
            ) : (
              <Link href={item.href} className="hover:text-rose-600 transition-colors">
                {item.label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
