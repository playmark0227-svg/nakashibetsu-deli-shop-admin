'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getSession, logout } from '@/lib/auth';
import { getGirlsByShopId } from '@/lib/api/girls';
import { getShopById } from '@/lib/api/shops';
import { Girl, Shop } from '@/lib/supabase';
import { Store, Users, LogOut, Edit, Plus, Eye, Clock } from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const [session, setSession] = useState<any>(null);
  const [shop, setShop] = useState<Shop | null>(null);
  const [girls, setGirls] = useState<Girl[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const auth = getSession();
    if (!auth) {
      router.push('/login');
      return;
    }

    setSession(auth);
    loadData(auth.shopId);
  }, [router]);

  const loadData = async (shopId: string) => {
    try {
      const [shopData, girlsData] = await Promise.all([
        getShopById(shopId),
        getGirlsByShopId(shopId),
      ]);

      setShop(shopData);
      setGirls(girlsData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    if (confirm('ログアウトしますか？')) {
      logout();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-400">読み込み中...</p>
        </div>
      </div>
    );
  }

  if (!session || !shop) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Store className="text-blue-500" size={32} />
              <div>
                <h1 className="text-xl font-bold text-white">{shop.name}</h1>
                <p className="text-sm text-gray-400">店舗管理画面</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
            >
              <LogOut size={18} />
              <span>ログアウト</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-200 text-sm mb-1">在籍キャスト</p>
                  <p className="text-4xl font-bold text-white">{girls.length}名</p>
                </div>
                <Users className="text-blue-300" size={48} />
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-200 text-sm mb-1">新人キャスト</p>
                  <p className="text-4xl font-bold text-white">
                    {girls.filter(g => g.is_new).length}名
                  </p>
                </div>
                <Users className="text-purple-300" size={48} />
              </div>
            </div>

            <div className="bg-gradient-to-br from-pink-600 to-pink-700 rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-pink-200 text-sm mb-1">総閲覧数</p>
                  <p className="text-4xl font-bold text-white">
                    {girls.reduce((sum, g) => sum + g.view_count, 0).toLocaleString()}
                  </p>
                </div>
                <Eye className="text-pink-300" size={48} />
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-700">
            <h2 className="text-xl font-bold text-white mb-4">クイックアクション</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link
                href="/work-status"
                className="flex items-center gap-3 p-4 bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 rounded-lg transition-all group"
              >
                <Clock className="text-white group-hover:scale-110 transition-transform" size={24} />
                <div>
                  <p className="text-white font-semibold">出勤状況管理</p>
                  <p className="text-rose-200 text-sm">本日の出勤状況を更新</p>
                </div>
              </Link>

              <Link
                href={`/girls/new?shop_id=${shop.id}`}
                className="flex items-center gap-3 p-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-lg transition-all group"
              >
                <Plus className="text-white group-hover:scale-110 transition-transform" size={24} />
                <div>
                  <p className="text-white font-semibold">キャストを追加</p>
                  <p className="text-blue-200 text-sm">新しいキャストを登録</p>
                </div>
              </Link>

              <Link
                href="/shop/edit"
                className="flex items-center gap-3 p-4 bg-gradient-to-r from-gray-700 to-gray-600 hover:from-gray-600 hover:to-gray-500 rounded-lg transition-all group"
              >
                <Edit className="text-white group-hover:scale-110 transition-transform" size={24} />
                <div>
                  <p className="text-white font-semibold">店舗情報を編集</p>
                  <p className="text-gray-300 text-sm">店舗の基本情報を更新</p>
                </div>
              </Link>
            </div>
          </div>

          {/* Girls List */}
          <div className="bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-700">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">在籍キャスト一覧</h2>
              <Link
                href={`/girls/new?shop_id=${shop.id}`}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm font-semibold"
              >
                <Plus size={16} />
                追加
              </Link>
            </div>

            {girls.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed border-gray-700 rounded-lg">
                <Users className="mx-auto mb-4 text-gray-600" size={48} />
                <p className="text-gray-400 mb-4">まだキャストが登録されていません</p>
                <Link
                  href={`/girls/new?shop_id=${shop.id}`}
                  className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 font-semibold"
                >
                  <Plus size={20} />
                  最初のキャストを登録
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-700/50 border-b border-gray-600">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                        名前
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                        年齢
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                        スリーサイズ
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                        ステータス
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                        閲覧数
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-semibold text-gray-300 uppercase tracking-wider">
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-700">
                    {girls.map((girl) => (
                      <tr key={girl.id} className="hover:bg-gray-700/30 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="h-10 w-10 flex-shrink-0">
                              {girl.thumbnail_url ? (
                                <img 
                                  src={`${girl.thumbnail_url}?t=${Date.now()}`}
                                  alt={girl.name}
                                  className="h-10 w-10 rounded-full object-cover"
                                />
                              ) : (
                                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center">
                                  <span className="text-lg">👧</span>
                                </div>
                              )}
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-semibold text-white">{girl.name}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-300">{girl.age}歳</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-300">
                            {girl.bust}-{girl.waist}-{girl.hip}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {girl.is_new && (
                            <span className="px-2 py-1 text-xs font-semibold rounded-full bg-pink-500/20 text-pink-300 border border-pink-500/50">
                              新人
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-300">{girl.view_count.toLocaleString()}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <Link
                            href={`/girls/${girl.id}`}
                            className="text-blue-400 hover:text-blue-300 inline-flex items-center gap-1"
                          >
                            <Edit size={16} />
                            編集
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
