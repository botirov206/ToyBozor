"use client";

import { useState } from "react";
import ImageUpload from "@/components/shared/ImageUpload";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import { HugeiconsIcon } from "@hugeicons/react";
import { PlusSignCircleIcon, Delete02Icon } from "@hugeicons/core-free-icons";

interface Singer { name: string; price: number; photo: string }
interface Car    { brand: string; price: number; photo: string }
interface MenuItem { name: string; photo: string }

interface ServiceFieldsProps {
  singers: Singer[];
  onSingersChange: (v: Singer[]) => void;
  karnay: { available: boolean; price?: number };
  onKarnayChange: (v: { available: boolean; price?: number }) => void;
  menuItems: MenuItem[];
  onMenuChange: (v: MenuItem[]) => void;
  cars: Car[];
  onCarsChange: (v: Car[]) => void;
}

type TabId = "singer" | "karnay" | "menu" | "car";

export default function ServiceFields({
  singers, onSingersChange,
  karnay, onKarnayChange,
  menuItems, onMenuChange,
  cars, onCarsChange,
}: ServiceFieldsProps) {
  const [tab, setTab] = useState<TabId>("singer");
  const [deleteTarget, setDeleteTarget] = useState<{ type: TabId; index: number } | null>(null);

  const tabs: { id: TabId; label: string }[] = [
    { id: "singer", label: "Honandalar" },
    { id: "karnay", label: "Musiqa xizmati" },
    { id: "menu", label: "Menyu" },
    { id: "car", label: "Mashinalar" },
  ];

  const numericInput = (
    value: number,
    onChange: (v: number) => void,
    placeholder: string
  ) => (
    <input
      type="text"
      inputMode="numeric"
      placeholder={placeholder}
      value={value === 0 ? "" : String(value)}
      onChange={(e) => {
        const v = e.target.value.replace(/\D/g, "");
        onChange(v === "" ? 0 : parseInt(v, 10));
      }}
      className="w-full border border-gray-200 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
    />
  );

  const handleDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === "singer") onSingersChange(singers.filter((_, j) => j !== deleteTarget.index));
    if (deleteTarget.type === "car") onCarsChange(cars.filter((_, j) => j !== deleteTarget.index));
    if (deleteTarget.type === "menu") onMenuChange(menuItems.filter((_, j) => j !== deleteTarget.index));
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-4">
      <h3 className="font-medium text-gray-700">Qo&apos;shimcha xizmatlar (ixtiyoriy)</h3>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-200">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab === t.id
                ? "border-rose-500 text-rose-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Singers */}
      {tab === "singer" && (
        <div className="space-y-3">
          {singers.length > 0 && (
            <table className="w-full text-sm border border-gray-200 rounded-lg overflow-hidden">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left px-3 py-2 font-medium text-gray-500">Ism</th>
                  <th className="text-left px-3 py-2 font-medium text-gray-500">Narx</th>
                  <th className="text-left px-3 py-2 font-medium text-gray-500">Surat</th>
                  <th className="px-3 py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {singers.map((s, i) => (
                  <tr key={i}>
                    <td className="px-3 py-2">
                      <input
                        placeholder="Ism"
                        value={s.name}
                        onChange={(e) => {
                          const arr = [...singers];
                          arr[i] = { ...arr[i], name: e.target.value };
                          onSingersChange(arr);
                        }}
                        className="w-full border border-gray-200 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
                      />
                    </td>
                    <td className="px-3 py-2">
                      {numericInput(s.price, (v) => {
                        const arr = [...singers];
                        arr[i] = { ...arr[i], price: v };
                        onSingersChange(arr);
                      }, "Narx (so'm)")}
                    </td>
                    <td className="px-3 py-2">
                      <ImageUpload
                        value={s.photo ? [s.photo] : []}
                        onChange={(urls) => {
                          const arr = [...singers];
                          arr[i] = { ...arr[i], photo: urls[0] ?? "" };
                          onSingersChange(arr);
                        }}
                        folder="singers"
                        max={1}
                        label="Surat"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        onClick={() => setDeleteTarget({ type: "singer", index: i })}
                        className="p-1.5 text-red-400 hover:bg-red-50 rounded transition-colors"
                      >
                        <HugeiconsIcon icon={Delete02Icon} size={16} color="currentColor" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <button
            type="button"
            onClick={() => onSingersChange([...singers, { name: "", price: 0, photo: "" }])}
            className="flex items-center gap-2 text-sm text-rose-600 hover:text-rose-700"
          >
            <HugeiconsIcon icon={PlusSignCircleIcon} size={16} color="currentColor" />
            Honanda qo&apos;shish
          </button>
        </div>
      )}

      {/* Musiqa xizmati (formerly Karnay) */}
      {tab === "karnay" && (
        <div className="space-y-3">
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <input
              type="checkbox"
              checked={karnay.available}
              onChange={(e) => onKarnayChange({ ...karnay, available: e.target.checked })}
              className="accent-rose-500"
            />
            Musiqa xizmati mavjud
          </label>
          {karnay.available && (
            <div className="w-48">
              {numericInput(
                karnay.price ?? 0,
                (v) => onKarnayChange({ ...karnay, price: v }),
                "Narx (so'm)"
              )}
            </div>
          )}
        </div>
      )}

      {/* Menu */}
      {tab === "menu" && (
        <div className="space-y-3">
          {menuItems.length > 0 && (
            <table className="w-full text-sm border border-gray-200 rounded-lg overflow-hidden">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left px-3 py-2 font-medium text-gray-500">Taom nomi</th>
                  <th className="text-left px-3 py-2 font-medium text-gray-500">Surat</th>
                  <th className="px-3 py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {menuItems.map((m, i) => (
                  <tr key={i}>
                    <td className="px-3 py-2">
                      <input
                        placeholder="Taom nomi"
                        value={m.name}
                        onChange={(e) => {
                          const arr = [...menuItems];
                          arr[i] = { ...arr[i], name: e.target.value };
                          onMenuChange(arr);
                        }}
                        className="w-full border border-gray-200 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <ImageUpload
                        value={m.photo ? [m.photo] : []}
                        onChange={(urls) => {
                          const arr = [...menuItems];
                          arr[i] = { ...arr[i], photo: urls[0] ?? "" };
                          onMenuChange(arr);
                        }}
                        folder="menu"
                        max={1}
                        label="Surat"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        onClick={() => setDeleteTarget({ type: "menu", index: i })}
                        className="p-1.5 text-red-400 hover:bg-red-50 rounded transition-colors"
                      >
                        <HugeiconsIcon icon={Delete02Icon} size={16} color="currentColor" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <button
            type="button"
            onClick={() => onMenuChange([...menuItems, { name: "", photo: "" }])}
            className="flex items-center gap-2 text-sm text-rose-600 hover:text-rose-700"
          >
            <HugeiconsIcon icon={PlusSignCircleIcon} size={16} color="currentColor" />
            Taom variantini qo&apos;shish
          </button>
        </div>
      )}

      {/* Cars */}
      {tab === "car" && (
        <div className="space-y-3">
          {cars.length > 0 && (
            <table className="w-full text-sm border border-gray-200 rounded-lg overflow-hidden">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left px-3 py-2 font-medium text-gray-500">Brand</th>
                  <th className="text-left px-3 py-2 font-medium text-gray-500">Narx</th>
                  <th className="text-left px-3 py-2 font-medium text-gray-500">Surat</th>
                  <th className="px-3 py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {cars.map((c, i) => (
                  <tr key={i}>
                    <td className="px-3 py-2">
                      <input
                        placeholder="Toyota, BMW..."
                        value={c.brand}
                        onChange={(e) => {
                          const arr = [...cars];
                          arr[i] = { ...arr[i], brand: e.target.value };
                          onCarsChange(arr);
                        }}
                        className="w-full border border-gray-200 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
                      />
                    </td>
                    <td className="px-3 py-2">
                      {numericInput(c.price, (v) => {
                        const arr = [...cars];
                        arr[i] = { ...arr[i], price: v };
                        onCarsChange(arr);
                      }, "Narx (so'm)")}
                    </td>
                    <td className="px-3 py-2">
                      <ImageUpload
                        value={c.photo ? [c.photo] : []}
                        onChange={(urls) => {
                          const arr = [...cars];
                          arr[i] = { ...arr[i], photo: urls[0] ?? "" };
                          onCarsChange(arr);
                        }}
                        folder="cars"
                        max={1}
                        label="Surat"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        onClick={() => setDeleteTarget({ type: "car", index: i })}
                        className="p-1.5 text-red-400 hover:bg-red-50 rounded transition-colors"
                      >
                        <HugeiconsIcon icon={Delete02Icon} size={16} color="currentColor" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <button
            type="button"
            onClick={() => onCarsChange([...cars, { brand: "", price: 0, photo: "" }])}
            className="flex items-center gap-2 text-sm text-rose-600 hover:text-rose-700"
          >
            <HugeiconsIcon icon={PlusSignCircleIcon} size={16} color="currentColor" />
            Mashina qo&apos;shish
          </button>
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        message="Bu qatorni o'chirishni tasdiqlaysizmi?"
        confirmLabel="O'chirish"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
