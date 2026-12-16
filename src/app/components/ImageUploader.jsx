"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function ImageUploader({
  folder = "services",
  onUploaded,
}) {
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setErrorMsg(null);

    try {
      const rawExt = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const safeFileName = `${folder}/${Date.now()}-${crypto.randomUUID()}.${rawExt}`;

      const { error: uploadError } = await supabase.storage
        .from("salon-media")
        .upload(safeFileName, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (uploadError) {
        throw uploadError;
      }

      const { data } = supabase.storage
        .from("salon-media")
        .getPublicUrl(safeFileName);

      onUploaded(data.publicUrl);
    } catch (err) {
      setErrorMsg(err?.message || "Görsel yüklenirken hata oluştu.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium">Görsel Dosyası Seç</label>
      <input
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        disabled={uploading}
        className="block w-full rounded-lg border p-2 text-sm"
      />
      {uploading && (
        <p className="text-xs text-blue-600">Görsel Supabase&apos;e yükleniyor...</p>
      )}
      {errorMsg && <p className="text-xs text-red-600">{errorMsg}</p>}
    </div>
  );
}