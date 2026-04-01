'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, Clock, Zap, Save, RefreshCw, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

interface Girl {
  id: string;
  name: string;
  age: number;
  thumbnail_url: string;
}

interface Schedule {
  girl_id: string;
  status: 'working' | 'scheduled' | 'off' | 'unknown';
  instant_available: boolean;
  start_time: string;
  end_time: string;
  notes: string;
}

export default function WorkStatusPage() {
  const router = useRouter();
  const [girls, setGirls] = useState<Girl[]>([]);
  const [schedules, setSchedules] = useState<Map<string, Schedule>>(new Map());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [shopId, setShopId] = useState<string>('');

  // 店舗IDを取得（認証情報から）
  useEffect(() => {
    const sessionData = sessionStorage.getItem('shop_auth');
    if (!sessionData) {
      router.push('/login');
      return;
    }
    
    try {
      const auth = JSON.parse(sessionData);
      if (auth.shopId) {
        setShopId(auth.shopId);
      } else {
        router.push('/login');
      }
    } catch (error) {
      console.error('Failed to parse session data:', error);
      router.push('/login');
    }
  }, [router]);

  // キャストと出勤状況を取得
  useEffect(() => {
    if (!shopId) return;

    const fetchData = async () => {
      try {
        setLoading(true);

        // キャスト一覧を取得
        const girlsRes = await fetch(`/api/girls?shop_id=${shopId}`);
        const girlsData = await girlsRes.json();
        
        if (girlsData.success) {
          setGirls(girlsData.girls || []);

          // 本日のスケジュールを取得
          const schedulesRes = await fetch(`/api/schedules?type=today&shop_id=${shopId}`);
          const schedulesData = await schedulesRes.json();

          if (schedulesData.success) {
            const scheduleMap = new Map<string, Schedule>();
            schedulesData.schedules.forEach((s: any) => {
              scheduleMap.set(s.girl_id, {
                girl_id: s.girl_id,
                status: s.status,
                instant_available: s.instant_available,
                start_time: s.start_time || '18:00',
                end_time: s.end_time || '24:00',
                notes: s.notes || '',
              });
            });
            setSchedules(scheduleMap);
          }
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
        toast.error('データの取得に失敗しました');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [shopId]);

  // スケジュールを更新
  const handleScheduleChange = (girlId: string, field: string, value: any) => {
    setSchedules(prev => {
      const newSchedules = new Map(prev);
      const existing = newSchedules.get(girlId) || {
        girl_id: girlId,
        status: 'unknown',
        instant_available: false,
        start_time: '18:00',
        end_time: '24:00',
        notes: '',
      };
      newSchedules.set(girlId, { ...existing, [field]: value });
      return newSchedules;
    });
  };

  // 保存
  const handleSave = async (girlId: string) => {
    const schedule = schedules.get(girlId);
    if (!schedule) {
      toast.error('スケジュールが設定されていません');
      return;
    }

    setSaving(true);
    try {
      const today = new Date().toISOString().split('T')[0];

      const res = await fetch('/api/schedules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          girl_id: girlId,
          shop_id: shopId,
          date: today,
          status: schedule.status,
          instant_available: schedule.instant_available,
          start_time: schedule.start_time,
          end_time: schedule.end_time,
          notes: schedule.notes,
          updated_by: shopId,
        }),
      });

      const data = await res.json();

      if (data.success) {
        toast.success('出勤状況を更新しました');
      } else {
        toast.error(data.error || '更新に失敗しました');
      }
    } catch (error) {
      console.error('Failed to save schedule:', error);
      toast.error('保存中にエラーが発生しました');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <RefreshCw className="w-8 h-8 animate-spin text-rose-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">出勤状況管理</h1>
          <p className="text-gray-700">本日のキャストの出勤状況を更新します</p>
        </div>

        <div className="grid gap-6">
          {girls.map(girl => {
            const schedule = schedules.get(girl.id) || {
              girl_id: girl.id,
              status: 'unknown' as const,
              instant_available: false,
              start_time: '18:00',
              end_time: '24:00',
              notes: '',
            };

            return (
              <div key={girl.id} className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
                <div className="flex items-start gap-4">
                  {/* キャスト画像 */}
                  <div className="flex-shrink-0">
                    <img
                      src={girl.thumbnail_url || '/placeholder-girl.jpg'}
                      alt={girl.name}
                      className="w-20 h-20 rounded-lg object-cover"
                    />
                  </div>

                  {/* フォーム */}
                  <div className="flex-1 space-y-4">
                    <h3 className="text-xl font-bold text-gray-900">{girl.name} ({girl.age})</h3>

                    {/* ステータス選択 */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-900 mb-2">
                        出勤状況
                      </label>
                      <select
                        value={schedule.status}
                        onChange={(e) => handleScheduleChange(girl.id, 'status', e.target.value)}
                        className="w-full px-4 py-2 bg-white text-gray-900 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                      >
                        <option value="unknown">未定</option>
                        <option value="working">🟢 出勤中</option>
                        <option value="scheduled">🟡 出勤予定</option>
                        <option value="off">🔴 本日休み</option>
                      </select>
                    </div>

                    {/* 時間設定 (出勤中 or 出勤予定の場合) */}
                    {(schedule.status === 'working' || schedule.status === 'scheduled') && (
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-semibold text-gray-900 mb-2">
                            開始時間
                          </label>
                          <input
                            type="time"
                            value={schedule.start_time}
                            onChange={(e) => handleScheduleChange(girl.id, 'start_time', e.target.value)}
                            className="w-full px-4 py-2 bg-white text-gray-900 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-900 mb-2">
                            終了時間
                          </label>
                          <input
                            type="time"
                            value={schedule.end_time}
                            onChange={(e) => handleScheduleChange(girl.id, 'end_time', e.target.value)}
                            className="w-full px-4 py-2 bg-white text-gray-900 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                  )}

                  {/* ソク姫対応 (出勤中の場合のみ) */}
                  {schedule.status === 'working' && (
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={`instant-${girl.id}`}
                        checked={schedule.instant_available}
                        onChange={(e) => handleScheduleChange(girl.id, 'instant_available', e.target.checked)}
                        className="w-5 h-5 text-rose-500 border-gray-300 rounded focus:ring-rose-500"
                      />
                      <label htmlFor={`instant-${girl.id}`} className="text-sm font-semibold text-gray-900 flex items-center space-x-2">
                        <Zap className="w-4 h-4 text-rose-500" />
                        <span>ソク姫対応可能</span>
                      </label>
                    </div>
                  )}

                  {/* 備考 */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      備考（お客様に表示されます）
                    </label>
                    <textarea
                      value={schedule.notes}
                      onChange={(e) => handleScheduleChange(girl.id, 'notes', e.target.value)}
                      placeholder="例: 20時以降限定、電話予約のみ"
                      rows={2}
                      className="w-full px-4 py-2 bg-white text-gray-900 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent placeholder:text-gray-400"
                    />
                  </div>

                  {/* 保存ボタン */}
                  <div className="flex justify-end">
                    <button
                      onClick={() => handleSave(girl.id)}
                      disabled={saving}
                      className="inline-flex items-center space-x-2 px-6 py-2 bg-rose-500 text-white font-semibold rounded-lg hover:bg-rose-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                    >
                      <Save className="w-4 h-4" />
                      <span>{saving ? '保存中...' : '保存'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {girls.length === 0 && (
          <div className="text-center py-16 bg-white rounded-xl shadow-md">
            <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 font-medium">キャストが登録されていません</p>
          </div>
        )}
      </div>
    </div>
    </div>
  );
}
