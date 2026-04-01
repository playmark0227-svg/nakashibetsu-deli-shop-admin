import { supabase } from './supabase';

export interface ShopAuth {
  shopId: string;
  shopName: string;
  loginId: string;
}

// 店舗の認証チェック
export async function authenticateShop(loginId: string, password: string): Promise<ShopAuth | null> {
  try {
    const { data, error } = await supabase
      .from('shops')
      .select('id, name, login_id, password_hash')
      .eq('login_id', loginId)
      .single();

    if (error || !data) {
      console.error('Shop not found:', error);
      return null;
    }

    // 簡易パスワードチェック（本番環境ではハッシュ化を推奨）
    if (data.password_hash !== password) {
      console.error('Invalid password');
      return null;
    }

    return {
      shopId: data.id,
      shopName: data.name,
      loginId: data.login_id,
    };
  } catch (error) {
    console.error('Authentication error:', error);
    return null;
  }
}

// セッションストレージのキー
const SESSION_KEY = 'shop_auth';

// セッション保存
export function saveSession(auth: ShopAuth): void {
  if (typeof window !== 'undefined') {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(auth));
  }
}

// セッション取得
export function getSession(): ShopAuth | null {
  if (typeof window !== 'undefined') {
    const data = sessionStorage.getItem(SESSION_KEY);
    if (data) {
      try {
        return JSON.parse(data);
      } catch {
        return null;
      }
    }
  }
  return null;
}

// セッション削除
export function clearSession(): void {
  if (typeof window !== 'undefined') {
    sessionStorage.removeItem(SESSION_KEY);
  }
}

// ログアウト
export function logout(): void {
  clearSession();
  if (typeof window !== 'undefined') {
    window.location.href = '/login';
  }
}
