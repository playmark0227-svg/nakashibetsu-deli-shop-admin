import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const shopId = searchParams.get('shop_id');

    if (!shopId) {
      return NextResponse.json(
        { success: false, error: 'shop_id is required' },
        { status: 400 }
      );
    }

    const { data: girls, error } = await supabase
      .from('girls')
      .select('*')
      .eq('shop_id', shopId)
      .order('ranking', { ascending: true });

    if (error) {
      console.error('Failed to fetch girls:', error);
      return NextResponse.json(
        { 
          success: false, 
          error: 'Failed to fetch girls',
          details: error.message,
          shop_id: shopId 
        },
        { status: 500 }
      );
    }

    console.log(`Found ${girls?.length || 0} girls for shop_id: ${shopId}`);

    return NextResponse.json({
      success: true,
      girls: girls || [],
      count: girls?.length || 0
    });
  } catch (error: any) {
    console.error('API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Internal server error',
        details: error?.message || 'Unknown error'
      },
      { status: 500 }
    );
  }
}
