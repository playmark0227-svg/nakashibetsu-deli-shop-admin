import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function GET(request: NextRequest) {
  try {
    // テーブルの存在確認
    const { data: tables, error: tableError } = await supabase
      .from('girl_schedules')
      .select('*')
      .limit(1);

    if (tableError) {
      return NextResponse.json({
        success: false,
        error: 'Table check failed',
        details: tableError.message,
        code: tableError.code,
        hint: tableError.hint
      });
    }

    // girlsテーブルも確認
    const { data: girls, error: girlsError } = await supabase
      .from('girls')
      .select('id, name, shop_id')
      .limit(5);

    // shopsテーブルも確認
    const { data: shops, error: shopsError } = await supabase
      .from('shops')
      .select('id, name')
      .limit(5);

    return NextResponse.json({
      success: true,
      message: 'Database tables check',
      girl_schedules: {
        exists: !tableError,
        count: tables?.length || 0,
        sample: tables || []
      },
      girls: {
        exists: !girlsError,
        count: girls?.length || 0,
        sample: girls || []
      },
      shops: {
        exists: !shopsError,
        count: shops?.length || 0,
        sample: shops || []
      }
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: 'Database test failed',
      details: error?.message || 'Unknown error'
    }, { status: 500 });
  }
}
