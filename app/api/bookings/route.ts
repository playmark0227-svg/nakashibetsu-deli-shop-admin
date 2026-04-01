import { NextRequest, NextResponse } from 'next/server';
import { sendBookingConfirmationEmail, sendBookingNotificationToShop } from '@/lib/email/templates';
import { getGirlById } from '@/lib/api/girls';
import { getShopById } from '@/lib/api/shops';
import { getPricePlansByShopId } from '@/lib/api/price-plans';
import { createBooking } from '@/lib/api/bookings';

// 店舗IDとメールアドレスのマッピング
const SHOP_EMAILS: Record<string, string> = {
  shop1: process.env.SHOP_EMAIL_PREMIUM || '',
  shop2: process.env.SHOP_EMAIL_ROYAL || '',
  shop3: process.env.SHOP_EMAIL_ELEGANCE || '',
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { girlId, date, timeSlot, duration, customerName, customerPhone, customerEmail, notes } = body;

    // バリデーション
    if (!girlId || !date || !timeSlot || !duration || !customerName || !customerPhone) {
      return NextResponse.json(
        { success: false, error: '必須項目が入力されていません' },
        { status: 400 }
      );
    }

    // 女の子と店舗の情報を取得
    const girl = await getGirlById(girlId);
    if (!girl) {
      return NextResponse.json(
        { success: false, error: '女の子が見つかりません' },
        { status: 404 }
      );
    }

    const shop = await getShopById(girl.shop_id);
    if (!shop) {
      return NextResponse.json(
        { success: false, error: '店舗が見つかりません' },
        { status: 404 }
      );
    }

    // 料金を取得
    const pricePlans = await getPricePlansByShopId(shop.id);
    const selectedPlan = pricePlans.find(p => p.duration === Number(duration));
    if (!selectedPlan) {
      return NextResponse.json(
        { success: false, error: '料金プランが見つかりません' },
        { status: 404 }
      );
    }

    // データベースに予約情報を保存
    const booking = await createBooking({
      girl_id: girlId,
      shop_id: shop.id,
      customer_name: customerName,
      customer_phone: customerPhone,
      customer_email: customerEmail || null,
      booking_date: date,
      time_slot: timeSlot,
      duration: Number(duration),
      total_price: selectedPlan.price,
      notes: notes || null,
    });

    if (!booking) {
      return NextResponse.json(
        { success: false, error: '予約の保存に失敗しました' },
        { status: 500 }
      );
    }

    // メールデータの準備
    const emailData = {
      girlName: girl.name,
      shopName: shop.name,
      shopPhone: shop.phone || '',
      customerName,
      customerPhone,
      customerEmail,
      date,
      timeSlot,
      duration: Number(duration),
      price: selectedPlan.price,
      notes,
    };

    // メール送信の結果を保存
    const results = {
      customerEmail: { success: false, sent: false },
      shopEmail: { success: false, sent: false },
    };

    // お客様へ確認メール送信（メールアドレスがある場合のみ）
    if (customerEmail) {
      const customerResult = await sendBookingConfirmationEmail(customerEmail, emailData);
      results.customerEmail = { success: customerResult.success, sent: true };
    }

    // 店舗へ通知メール送信
    const shopEmail = SHOP_EMAILS[shop.id];
    if (shopEmail) {
      const shopResult = await sendBookingNotificationToShop(shopEmail, emailData);
      results.shopEmail = { success: shopResult.success, sent: true };
    }

    return NextResponse.json({
      success: true,
      message: '予約を受け付けました',
      results,
      booking: {
        id: booking.id,
        girlName: girl.name,
        shopName: shop.name,
        date,
        timeSlot,
        duration: Number(duration),
        price: selectedPlan.price,
      },
    });
  } catch (error) {
    console.error('Booking API error:', error);
    return NextResponse.json(
      { success: false, error: '予約処理中にエラーが発生しました' },
      { status: 500 }
    );
  }
}
