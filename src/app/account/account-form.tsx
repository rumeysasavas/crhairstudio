'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';
import {
  ArrowLeft,
  User,
  Phone,
  Mail,
  Save,
  LogOut,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

type Claims = {
  sub?: string;
  email?: string;
};

export default function AccountForm({ claims }: { claims: Claims | null }) {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(Boolean(claims?.sub));
  const [saving, setSaving] = useState(false);
  const [fullname, setFullname] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const getProfile = useCallback(async () => {
    if (!claims?.sub) return;

    try {
      const { data, error, status } = await supabase
        .from('profiles')
        .select('full_name, phone, email')
        .eq('id', claims.sub)
        .maybeSingle();

      if (error && status !== 406) {
        throw error;
      }

      setStatusMessage(null);
      if (data) {
        setFullname(data.full_name ?? '');
        setPhone(data.phone ?? '');
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error && err.message
          ? `Profil bilgileri yüklenirken hata: ${err.message}`
          : 'Profil bilgileri yüklenirken bir sorun oluştu.';
      setStatusMessage({
        type: 'error',
        text: msg,
      });
    } finally {
      setLoading(false);
    }
  }, [claims, supabase]);

  useEffect(() => {
    void Promise.resolve().then(getProfile);
  }, [getProfile]);

  async function updateProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!claims?.sub) return;

    try {
      setSaving(true);
      setStatusMessage(null);

      const payload = {
        id: claims.sub,
        full_name: fullname.trim(),
        phone: phone.trim(),
        email: claims.email ?? null,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from('profiles')
        .upsert(payload, { onConflict: 'id' });

      if (error) {
        throw new Error(
          `${error.message}${error.details ? ` (${error.details})` : ''}`
        );
      }

      setStatusMessage({
        type: 'success',
        text: 'Bilgileriniz kaydedildi, yönlendiriliyorsunuz...',
      });

      // Güncelleme sonrası direkt giriş yapılmış anasayfaya yönlendir
      router.push('/');
      router.refresh();
    } catch (err: unknown) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'Güncelleme sırasında bir hata oluştu.';
      setStatusMessage({
        type: 'error',
        text: message,
      });
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center px-4 py-16 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-lg w-full bg-neutral-900 border border-neutral-800 p-8 rounded-3xl shadow-2xl space-y-7 relative z-10">
        {/* Üst Bağlantı */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-400 hover:text-amber-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Anasayfaya Dön
          </Link>
          <span className="font-serif text-sm font-bold tracking-wider text-amber-500">
            C &amp; R STUDIO
          </span>
        </div>

        {/* Başlık */}
        <div className="space-y-1">
          <h1 className="text-xl font-serif font-bold text-white">
            Hesap ve Profil Ayarları
          </h1>
          <p className="text-xs text-neutral-400">
            Ad soyad ve telefon numaranızı buradan güncelleyebilirsiniz.
          </p>
        </div>

        {/* Durum Mesajı */}
        {statusMessage && (
          <div
            className={`p-4 rounded-2xl flex items-center gap-3 text-xs border ${
              statusMessage.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-red-500/10 border-red-500/30 text-red-400'
            }`}
          >
            {statusMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}

        {loading ? (
          <div className="py-10 text-center text-xs text-neutral-400">
            Profil bilgileri yükleniyor...
          </div>
        ) : (
          <form onSubmit={updateProfile} className="space-y-4">
            {/* E-posta */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-widest text-neutral-400 font-bold">
                E-posta Adresi
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                <input
                  type="text"
                  value={claims?.email ?? ''}
                  disabled
                  className="w-full bg-neutral-950 border border-neutral-800/80 rounded-2xl px-4 py-3 pl-11 text-xs text-neutral-400 cursor-not-allowed"
                />
              </div>
            </div>

            {/* Ad Soyad */}
            <div className="space-y-1.5">
              <label
                htmlFor="fullName"
                className="text-[10px] uppercase tracking-widest text-neutral-400 font-bold"
              >
                Ad Soyad
              </label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                <input
                  id="fullName"
                  type="text"
                  value={fullname}
                  onChange={(e) => setFullname(e.target.value)}
                  placeholder="Adınız ve soyadınız"
                  className="w-full bg-black border border-neutral-800 rounded-2xl px-4 py-3 pl-11 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>
            </div>

            {/* Telefon Numarası */}
            <div className="space-y-1.5">
              <label
                htmlFor="phone"
                className="text-[10px] uppercase tracking-widest text-neutral-400 font-bold"
              >
                Telefon Numarası
              </label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                <input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="05XX XXX XX XX"
                  className="w-full bg-black border border-neutral-800 rounded-2xl px-4 py-3 pl-11 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>
            </div>

            {/* Kaydet Butonu */}
            <button
              type="submit"
              disabled={saving}
              className="w-full py-3.5 mt-2 rounded-2xl bg-amber-500 text-black font-bold text-xs uppercase tracking-wider hover:bg-amber-400 disabled:opacity-60 transition-all shadow-lg shadow-amber-500/20 cursor-pointer flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Kaydediliyor...' : 'Bilgileri Güncelle'}
            </button>
          </form>
        )}

        {/* Çıkış Yap */}
        <form
          action="/auth/signout"
          method="post"
          className="pt-3 border-t border-neutral-800"
        >
          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-neutral-950 border border-neutral-800 text-neutral-300 hover:text-white hover:border-neutral-700 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Çıkış Yap
          </button>
        </form>
      </div>
    </main>
  );
}