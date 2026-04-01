import { supabase, Booking } from '../supabase';

// すべての予約を取得
export async function getAllBookings(): Promise<Booking[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching bookings:', error);
    return [];
  }

  return data || [];
}

// 予約を作成
export async function createBooking(
  booking: Omit<Booking, 'id' | 'status' | 'created_at' | 'updated_at'>
): Promise<Booking | null> {
  const { data, error } = await supabase
    .from('bookings')
    .insert([{ ...booking, status: 'pending' }])
    .select()
    .single();

  if (error) {
    console.error('Error creating booking:', error);
    return null;
  }

  return data;
}

// 予約を更新
export async function updateBooking(id: string, updates: Partial<Booking>): Promise<Booking | null> {
  const { data, error } = await supabase
    .from('bookings')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating booking:', error);
    return null;
  }

  return data;
}

// 予約ステータスを更新
export async function updateBookingStatus(
  id: string,
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
): Promise<boolean> {
  const { error } = await supabase
    .from('bookings')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    console.error('Error updating booking status:', error);
    return false;
  }

  return true;
}

// 予約を削除
export async function deleteBooking(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('bookings')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting booking:', error);
    return false;
  }

  return true;
}

// 店舗の予約を取得
export async function getBookingsByShopId(shopId: string): Promise<Booking[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .eq('shop_id', shopId)
    .order('booking_date', { ascending: true });

  if (error) {
    console.error('Error fetching bookings by shop:', error);
    return [];
  }

  return data || [];
}

// 女の子の予約を取得
export async function getBookingsByGirlId(girlId: string): Promise<Booking[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .eq('girl_id', girlId)
    .order('booking_date', { ascending: true });

  if (error) {
    console.error('Error fetching bookings by girl:', error);
    return [];
  }

  return data || [];
}
