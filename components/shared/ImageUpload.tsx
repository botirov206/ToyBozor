"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { UploadSquare01Icon, Cancel01Icon } from "@hugeicons/core-free-icons";

interface ImageUploadProps {
  value: string[];
  onChange: (urls: string[]) => void;
  folder?: string;
  max?: number;
  label?: string;
}

export default function ImageUpload({
  value,
  onChange,
  folder = "halls",
  max = 10,
  label = "Suratlar yuklash",
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files || !files.length) return;
    if (value.length + files.length > max) {
      toast.error(`Maksimal ${max} ta surat`);
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach((f) => formData.append("files", f));
      formData.append("folder", folder);

      const res = await fetch("/api/upload", { method: "POST", body: formData });
      if (!res.ok) throw new Error("Yuklashda xatolik");

      const data = await res.json();
      onChange([...value, ...data.urls]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Xatolik");
    } finally {
      setUploading(false);
    }
  };

  const remove = (url: string) => onChange(value.filter((u) => u !== url));

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium text-gray-700">{label}</label>

      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); handleFiles(e.dataTransfer.files); }}
        className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center cursor-pointer hover:border-rose-300 hover:bg-rose-50 transition-colors"
      >
        <HugeiconsIcon icon={UploadSquare01Icon} size={32} color="#9ca3af" className="mx-auto mb-2" />
        <p className="text-sm text-gray-500">
          {uploading ? "Yuklanmoqda..." : "Fayllarni bu yerga tashlang yoki bosing"}
        </p>
        <p className="text-xs text-gray-400 mt-1">PNG, JPG, WebP (maks. {max} ta)</p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {value.length > 0 && (
        <div className="grid grid-cols-4 gap-2">
          {value.map((url) => (
            <div key={url} className="relative group rounded-lg overflow-hidden aspect-video">
              <Image src={url} alt="upload" fill className="object-cover" />
              <button
                type="button"
                onClick={() => remove(url)}
                className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <HugeiconsIcon icon={Cancel01Icon} size={12} color="currentColor" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
