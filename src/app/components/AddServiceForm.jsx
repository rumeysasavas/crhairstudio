"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import ImageUploader from "./ImageUploader";

export default function AddServiceForm() {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Saç");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState("45");
  const [imageUrl, setImageUrl] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);

    const { error } = await supabase.from("services").insert({
      name,
      category,
      description: description || null,
      price: Number(price),
      duration_minutes: Number(duration),
      image_url: imageUrl || null,
    });

    setSaving(false);

    if (error) {
      alert("Kayıt hatası: " + error.message);
      return;
    }

    alert("Hizmet ve görseli başarıyla kaydedildi!");
    setName("");
    setDescription("");
    setPrice("");
    setImageUrl("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-md space-y-4 rounded-xl border bg-white p-5 shadow-sm"
    >
      <h2 className="text-lg font-semibold">Yeni Hizmet Ekle</h2>

      <input
        type="text"
        placeholder="Hizmet adı (örn: Kesim & Fön)"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        className="w-full rounded-lg border p-2"
      />

      <input
        type="text"
        placeholder="Kategori (Saç, Tırnak, Makyaj)"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        required
        className="w-full rounded-lg border p-2"
      />

      <input
        type="text"
        placeholder="Kısa açıklama (opsiyonel)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className="w-full rounded-lg border p-2"
      />

      <div className="grid grid-cols-2 gap-3">
        <input
          type="number"
          placeholder="Fiyat (TL)"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
          className="w-full rounded-lg border p-2"
        />
        <input
          type="number"
          placeholder="Süre (dk)"
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
          required
          className="w-full rounded-lg border p-2"
        />
      </div>

      <ImageUploader
        folder="services"
        onUploaded={(url) => setImageUrl(url)}
      />

      {imageUrl && (
        <div>
          <p className="mb-1 text-xs text-gray-500">Yüklenen Görsel Önizleme:</p>
          <img
            src={imageUrl}
            alt="Önizleme"
            className="h-36 w-full rounded-lg border object-cover"
          />
        </div>
      )}

      <button
        type="submit"
        disabled={saving}
        className="w-full rounded-lg bg-black py-2 text-white disabled:opacity-50"
      >
        {saving ? "Kaydediliyor..." : "Hizmeti Kaydet"}
      </button>
    </form>
  );
}