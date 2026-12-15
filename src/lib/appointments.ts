import { createClient } from '@/lib/supabase/client';

export interface AppointmentData {
  customerName: string;
  phone: string;
  service: string;
  category: string;
  date: string;
  time: string;
}

export async function createAppointment(data: AppointmentData) {
  try {
    const supabase = createClient();

    const { data: inserted, error } = await supabase
      .from('appointments')
      .insert({
        customer_name: data.customerName,
        phone: data.phone,
        service: data.service,
        category: data.category,
        appointment_date: data.date,
        start_time: data.time,
        status: 'pending',
      })
      .select('id')
      .single();

    if (error) {
      throw error;
    }

    return { success: true, id: inserted.id };
  } catch (error) {
    console.error('Randevu kaydedilirken hata oluştu:', error);
    return { success: false, error };
  }
}