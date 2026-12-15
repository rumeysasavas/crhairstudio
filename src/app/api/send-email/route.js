import { createClient } from '@/lib/supabase/server';
import { sendMail } from '@/lib/supabase/mail';

export const runtime = 'nodejs';

function escapeHtml(value) {
  return String(value ?? '').replace(
    /[&<>"']/g,
    (char) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    })[char]
  );
}

export async function POST(request) {
  try {
    const supabase = await createClient();

    // Kullanıcı kontrolü
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user || !user.email) {
      return Response.json(
        { error: 'Oturum bulunamadı.' },
        { status: 401 }
      );
    }

    const { appointmentId } = await request.json();

    if (!appointmentId) {
      return Response.json(
        { error: 'Randevu bulunamadı.' },
        { status: 400 }
      );
    }

    // Randevu bilgilerini getir
    const { data: appointment, error } = await supabase
      .from('appointments')
      .select(`
        id,
        appointment_date,
        start_time,
        end_time,
        status,
        notes,
        created_at,
        services (
          name,
          price,
          duration_minutes
        ),
        staff (
          full_name
        )
      `)
      .eq('id', appointmentId)
      .eq('user_id', user.id)
      .single();

    if (error || !appointment) {
      return Response.json(
        { error: 'Randevu bulunamadı.' },
        { status: 404 }
      );
    }

    // Sadece yeni ve bekleyen randevular
    const age =
      Date.now() -
      new Date(appointment.created_at).getTime();

    if (
      !Number.isFinite(age) ||
      age < 0 ||
      age > 15 * 60 * 1000 ||
      appointment.status !== 'pending'
    ) {
      return Response.json(
        { error: 'Bildirim gönderilemez.' },
        { status: 400 }
      );
    }

    const service = Array.isArray(appointment.services)
      ? appointment.services[0]
      : appointment.services;

    const staff = Array.isArray(appointment.staff)
      ? appointment.staff[0]
      : appointment.staff;

    const date = appointment.appointment_date
      .split('-')
      .reverse()
      .join('.');

    const startTime =
      appointment.start_time.slice(0, 5);

    const endTime =
      appointment.end_time.slice(0, 5);

    const details = `
Hizmet: ${service?.name ?? '-'}
Uzman: ${staff?.full_name ?? '-'}
Tarih: ${date}
Saat: ${startTime} - ${endTime}
Süre: ${service?.duration_minutes ?? '-'} dakika
Ücret: ${service?.price ?? '-'} TL
Durum: Onay Bekliyor
Not: ${appointment.notes || '-'}
    `;

    // Randevu onaylama bağlantısı
    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL ||
      'http://localhost:3000';

    const confirmUrl = new URL(
      '/api/appointments/confirm',
      siteUrl
    );

    confirmUrl.searchParams.set(
      'id',
      appointment.id
    );

    // MÜŞTERİYE E-POSTA
    const customerResult = await sendMail({
      to: user.email,

      subject:
        'C & R Studio - Randevu Talebiniz Alındı',

      idempotencyKey:
        `customer-booking-${appointment.id}`,

      text: `
Merhaba,

Randevu talebiniz başarıyla alınmıştır.

${details}

Randevunuz salon yönetiminin onayını beklemektedir.

C & R STUDIO
      `,

      html: `
        <div style="
          background:#111;
          color:white;
          padding:30px;
          border-radius:15px;
          font-family:Arial;
        ">

          <h2 style="color:#f59e0b;">
            C &amp; R STUDIO
          </h2>

          <h3>Randevu Talebiniz Alındı</h3>

          <pre style="
            white-space:pre-wrap;
            font-family:Arial;
            line-height:1.8;
          ">${escapeHtml(details)}</pre>

          <p style="color:#f59e0b;">
            Randevunuz onay beklemektedir.
          </p>

          <p>
            Onaylandığında tekrar bilgilendirileceksiniz.
          </p>

        </div>
      `,
    });

    // SALON YÖNETİMİNE E-POSTA

    let salonSent = false;

    if (process.env.SALON_EMAIL) {
      const salonResult = await sendMail({
        to: process.env.SALON_EMAIL,

        subject:
          'Yeni Randevu Talebi - C & R Studio',

        idempotencyKey:
          `salon-booking-${appointment.id}`,

        text: `
Yeni bir randevu oluşturuldu.

Müşteri: ${user.email}

${details}

Randevuyu incelemek ve onaylamak için:

${confirmUrl.toString()}
        `,

        html: `
          <div style="
            background:#111;
            color:white;
            padding:30px;
            border-radius:15px;
            font-family:Arial;
          ">

            <h2 style="color:#f59e0b;">
              C &amp; R STUDIO
            </h2>

            <h3>Yeni Randevu Talebi</h3>

            <p>
              Müşteri: ${escapeHtml(user.email)}
            </p>

            <pre style="
              white-space:pre-wrap;
              font-family:Arial;
              line-height:1.8;
            ">${escapeHtml(details)}</pre>

            <a
              href="${escapeHtml(confirmUrl.toString())}"
              style="
                display:inline-block;
                background:#f59e0b;
                color:black;
                padding:14px 25px;
                border-radius:10px;
                text-decoration:none;
                font-weight:bold;
              "
            >
              Randevuyu Onayla
            </a>

          </div>
        `,
      });

      salonSent = salonResult.success;
    }

    return Response.json({
      customerSent: customerResult.success,
      salonSent,
    });

  } catch (error) {
    console.error(
      'Bildirim hatası:',
      error.message
    );

    return Response.json(
      { error: 'Bildirim gönderilemedi.' },
      { status: 500 }
    );
  }
}