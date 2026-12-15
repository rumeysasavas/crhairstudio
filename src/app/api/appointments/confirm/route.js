import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

function htmlResponse(title, message, isSuccess = true) {
  const accentColor = isSuccess ? '#22c55e' : '#ef4444';
  return new NextResponse(
    `<!DOCTYPE html>
    <html lang="tr">
      <head>
        <meta charset="utf-8" />
        <title>${title}</title>
      </head>
      <body style="margin:0; background:#09090b; color:#ffffff; font-family:Arial,sans-serif; display:flex; align-items:center; justify-content:center; min-height:100vh; padding:16px;">
        <div style="max-width:440px; width:100%; background:#18181b; border:1px solid #27272a; border-radius:16px; padding:28px; text-align:center;">
          <div style="font-size:12px; letter-spacing:2px; color:#f59e0b; font-weight:bold; margin-bottom:10px;">C &amp; R STUDIO</div>
          <h1 style="margin:0 0 12px; font-size:22px; color:${accentColor};">${title}</h1>
          <p style="margin:0 0 24px; font-size:14px; color:#d4d4d8; line-height:1.5;">${message}</p>
          <a href="/" style="display:inline-block; background:#f59e0b; color:#000000; text-decoration:none; font-weight:bold; padding:10px 20px; border-radius:10px; font-size:13px;">
            Anasayfaya Dön
          </a>
        </div>
      </body>
    </html>`,
    {
      status: isSuccess ? 200 : 400,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    }
  );
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return htmlResponse('Geçersiz Bağlantı', 'Randevu bilgisi bulunamadı.', false);
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from('appointments')
    .update({ status: 'confirmed' })
    .eq('id', id)
    .select('id, appointment_date, start_time, status')
    .single();

  if (error || !data) {
    console.error('Randevu onaylama hatası:', error);
    return htmlResponse(
      'Onay İşlemi Tamamlanamadı',
      'Randevu kaydına erişilemedi veya yetki/RLS kuralı engelledi. Supabase tablo ve politika ayarlarını kontrol edin.',
      false
    );
  }

  return htmlResponse(
    'Randevu Onaylandı',
    `${data.appointment_date} tarihli ve ${data.start_time?.slice(0, 5) || ''} saatli randevu başarıyla onaylandı.`,
    true
  );
}