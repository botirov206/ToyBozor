"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";

export default function AdminNewOwnerPage() {
  const locale = useLocale();
  const router = useRouter();
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", username: "", password: "" });
  const [loading, setLoading] = useState(false);

  const set = (k: keyof typeof form, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/owners", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Xatolik");
      }
      toast.success("Egasi yaratildi");
      router.push(`/${locale}/admin/owners`);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Xatolik");
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { key: "firstName", label: "Ism", type: "text" },
    { key: "lastName", label: "Familiya", type: "text" },
    { key: "email", label: "Email", type: "email" },
    { key: "username", label: "Username", type: "text" },
    { key: "password", label: "Parol", type: "password" },
  ] as const;

  return (
    <div className="space-y-6 max-w-lg">
      <div className="flex items-center gap-3">
        <Link href={`/${locale}/admin/owners`} className="text-gray-400 hover:text-gray-600">
          <HugeiconsIcon icon={ArrowLeft01Icon} size={20} color="currentColor" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Yangi egasi qo&apos;shish</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        {fields.map(({ key, label, type }) => (
          <div key={key}>
            <label className="text-sm font-medium text-gray-700 block mb-1">{label}</label>
            <input
              required
              type={type}
              value={form[key]}
              onChange={(e) => set(key, e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
            />
          </div>
        ))}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-rose-600 text-white py-2.5 rounded-lg font-semibold hover:bg-rose-700 transition-colors disabled:opacity-50"
        >
          {loading ? "..." : "Yaratish"}
        </button>
      </form>
    </div>
  );
}
