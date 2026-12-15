import nodemailer from 'nodemailer';
import { Resend } from 'resend';

export async function sendMail({
  to,
  subject,
  text,
  html,
  idempotencyKey,
}) {
  try {
    // Gmail ile gönderim
    if (process.env.MAIL_PROVIDER === 'gmail') {
      const transporter = nodemailer.createTransport({
        service: 'gmail',

        auth: {
          user: process.env.GMAIL_USER,
          pass: process.env.GMAIL_APP_PASSWORD,
        },
      });

      const result = await transporter.sendMail({
        from: `"C & R Studio" <${process.env.GMAIL_USER}>`,
        to,
        subject,
        text,
        html,
      });

      return {
        success: result.accepted.length > 0,
      };
    }

    // Resend ile gönderim
    const resend = new Resend(
      process.env.RESEND_API_KEY
    );

    const result = await resend.emails.send(
      {
        from: process.env.EMAIL_FROM,
        to,
        subject,
        text,
        html,
      },
      {
        idempotencyKey,
      }
    );

    if (result.error) {
      console.error(
        'Resend hatası:',
        result.error.message
      );

      return { success: false };
    }

    return { success: true };

  } catch (error) {
    console.error(
      'E-posta gönderim hatası:',
      error.message
    );

    return {
      success: false,
    };
  }
}