'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { getSession, logout } from '@/lib/auth';
import { getAllShops } from '@/lib/api/shops';
import { createGirl } from '@/lib/api/girls';
import { uploadImage, resizeImage } from '@/lib/storage';
import { Save, ArrowLeft, Upload, Store, LogOut } from 'lucide-react';
import { Shop } from '@/lib/supabase';

export default function NewGirlPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const shopIdFromUrl = searchParams.get('shop_id');
  
  const [session, setSession] = useState<any>(null);
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string>('');

  const [formData, setFormData] = useState({
    name: '',
    age: 20,
    height: 155,
    bust: 85,
    waist: 58,
    hip: 86,
    blood_type: 'A',
    shop_id: '',
    description: '',
    charmPoints: '',
    availableOptions: '',
    is_new: true,
  });

  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);

  useEffect(() => {
    const auth = getSession();
    if (!auth) {
      router.push('/login');
      return;
    }
    setSession(auth);

    const fetchShops = async () => {
      try {
        const shopsData = await getAllShops();
        setShops(shopsData);
        
        // 自分の店舗IDを設定
        setFormData(prev => ({ ...prev, shop_id: auth.shopId }));
      } catch (error) {
        console.error('Error fetching shops:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchShops();
  }, [router]);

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

  if (!session) {
    return null;
  }

  const handleLogout = () => {
    if (confirm('ログアウトしますか？')) {
      logout();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // ファイルサイズチェック（5MB以下）
      if (file.size > 5 * 1024 * 1024) {
        alert('ファイルサイズは5MB以下にしてください');
        return;
      }

      // ファイル形式チェック
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        alert('画像ファイル（JPG, PNG, GIF, WebP）のみアップロードできます');
        return;
      }

      setThumbnailFile(file);
      
      // プレビュー表示
      const reader = new FileReader();
      reader.onloadend = () => {
        setThumbnailPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name) {
      alert('名前を入力してください');
      return;
    }

    setIsSubmitting(true);
    setUploadProgress('');

    try {
      let thumbnailUrl: string | null = null;

      // 画像がアップロードされている場合
      if (thumbnailFile) {
        try {
          setUploadProgress('画像をリサイズ中...');
          // 画像をリサイズ
          const resizedFile = await resizeImage(thumbnailFile, 800, 1200);
          
          setUploadProgress('画像をアップロード中...');
          // 一時的なIDを生成
          const tempId = `temp-${Date.now()}`;
          
          // Supabaseにアップロード
          const uploadedUrl = await uploadImage(
            resizedFile,
            'girl-images',
            `profiles/${tempId}.${thumbnailFile.name.split('.').pop()}`
          );

          if (uploadedUrl) {
            thumbnailUrl = uploadedUrl;
            setUploadProgress('画像アップロード完了！');
          }
        } catch (imageError) {
          // 画像アップロードに失敗しても続行
          console.error('Image upload error:', imageError);
          setUploadProgress('');
          
          // ストレージバケットエラーの場合は詳細なメッセージを表示
          const errorMessage = (imageError as Error).message;
          if (errorMessage.includes('Bucket not found') || errorMessage.includes('ストレージバケット')) {
            const shouldContinue = confirm(
              'ストレージバケットが見つかりません。\n\n' +
              'Supabaseで「girl-images」と「shop-images」バケットを作成してください。\n\n' +
              '画像なしで登録を続行しますか？'
            );
            if (!shouldContinue) {
              throw new Error('登録をキャンセルしました');
            }
          } else {
            const shouldContinue = confirm(
              `画像のアップロードに失敗しました: ${errorMessage}\n\n画像なしで登録を続行しますか？`
            );
            if (!shouldContinue) {
              throw new Error('登録をキャンセルしました');
            }
          }
        }
      }

      setUploadProgress('データを保存中...');

      // データベースに新規作成
      const newGirl = await createGirl({
        shop_id: formData.shop_id,
        name: formData.name,
        age: Number(formData.age),
        height: Number(formData.height),
        bust: Number(formData.bust),
        waist: Number(formData.waist),
        hip: Number(formData.hip),
        blood_type: formData.blood_type,
        description: formData.description,
        charm_points: formData.charmPoints.split(',').map(s => s.trim()).filter(s => s),
        available_options: formData.availableOptions.split(',').map(s => s.trim()).filter(s => s),
        thumbnail_url: thumbnailUrl,
        image_urls: null,
        ranking: 999,
        view_count: 0,
        is_new: formData.is_new,
      });

      if (!newGirl) {
        throw new Error('データの保存に失敗しました');
      }

      setUploadProgress('登録完了！');
      alert('登録しました！');
      router.push('/dashboard');
    } catch (error) {
      console.error('Error creating girl:', error);
      alert('登録中にエラーが発生しました: ' + (error as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Store className="text-blue-500" size={32} />
              <div>
                <h1 className="text-xl font-bold text-white">{session.shopName}</h1>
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

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Back Button */}
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-gray-400 hover:text-gray-300 mb-6 transition-colors"
          >
            <ArrowLeft size={20} />
            <span>ダッシュボードに戻る</span>
          </Link>

          <h1 className="text-3xl font-bold text-white mb-8">
            新しいキャストを登録
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
              {/* Image Upload */}
              <div className="bg-gray-800 rounded-xl shadow-md p-6">
                <h2 className="text-xl font-bold text-white mb-4">プロフィール写真</h2>
                <div className="flex flex-col md:flex-row gap-6">
                  <div className="flex-shrink-0">
                    <div className="w-48 h-64 bg-gradient-to-br from-pink-200 to-purple-200 rounded-lg flex items-center justify-center overflow-hidden">
                      {thumbnailPreview ? (
                        <img src={thumbnailPreview} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-6xl">👧</span>
                      )}
                    </div>
                  </div>
                  <div className="flex-1">
                    <label className="block">
                      <div className="border-2 border-dashed border-gray-600 rounded-lg p-8 text-center hover:border-pink-500 transition-colors cursor-pointer">
                        <Upload className="mx-auto mb-2 text-gray-400" size={32} />
                        <p className="text-gray-600 mb-2">クリックして画像をアップロード</p>
                        <p className="text-xs text-gray-500">PNG, JPG, GIF, WebP (最大5MB)</p>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                          disabled={isSubmitting}
                        />
                      </div>
                    </label>
                    {thumbnailFile && (
                      <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                        <p className="text-sm text-green-800">
                          ✓ 選択されたファイル: {thumbnailFile.name}
                        </p>
                      </div>
                    )}
                    {uploadProgress && (
                      <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <p className="text-sm text-blue-800">{uploadProgress}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Basic Info */}
              <div className="bg-gray-800 rounded-xl shadow-md p-6">
                <h2 className="text-xl font-bold text-white mb-4">基本情報</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-200 mb-2">
                      名前 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      disabled={isSubmitting}
                      className="w-full px-4 py-2 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 bg-gray-700 text-white"
                      placeholder="例: あやか"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">
                      店舗
                    </label>
                    <div className="w-full px-4 py-2 border border-gray-600 rounded-lg bg-gray-700 text-white">
                      {session.shopName}
                    </div>
                    <input type="hidden" name="shop_id" value={formData.shop_id} />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-200 mb-2">
                      年齢
                    </label>
                    <input
                      type="number"
                      name="age"
                      value={formData.age}
                      onChange={handleChange}
                      min="18"
                      max="99"
                      disabled={isSubmitting}
                      className="w-full px-4 py-2 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 bg-gray-700 text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-200 mb-2">
                      血液型
                    </label>
                    <select
                      name="blood_type"
                      value={formData.blood_type}
                      onChange={handleChange}
                      disabled={isSubmitting}
                      className="w-full px-4 py-2 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 bg-gray-700 text-white"
                    >
                      <option value="A" className="bg-gray-700 text-white">A型</option>
                      <option value="B" className="bg-gray-700 text-white">B型</option>
                      <option value="O" className="bg-gray-700 text-white">O型</option>
                      <option value="AB" className="bg-gray-700 text-white">AB型</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Body Measurements */}
              <div className="bg-gray-800 rounded-xl shadow-md p-6">
                <h2 className="text-xl font-bold text-white mb-4">スリーサイズ</h2>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-200 mb-2">
                      身長 (cm)
                    </label>
                    <input
                      type="number"
                      name="height"
                      value={formData.height}
                      onChange={handleChange}
                      disabled={isSubmitting}
                      className="w-full px-4 py-2 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 bg-gray-700 text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-200 mb-2">
                      バスト (cm)
                    </label>
                    <input
                      type="number"
                      name="bust"
                      value={formData.bust}
                      onChange={handleChange}
                      disabled={isSubmitting}
                      className="w-full px-4 py-2 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 bg-gray-700 text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-200 mb-2">
                      ウエスト (cm)
                    </label>
                    <input
                      type="number"
                      name="waist"
                      value={formData.waist}
                      onChange={handleChange}
                      disabled={isSubmitting}
                      className="w-full px-4 py-2 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 bg-gray-700 text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-200 mb-2">
                      ヒップ (cm)
                    </label>
                    <input
                      type="number"
                      name="hip"
                      value={formData.hip}
                      onChange={handleChange}
                      disabled={isSubmitting}
                      className="w-full px-4 py-2 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 bg-gray-700 text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="bg-gray-800 rounded-xl shadow-md p-6">
                <h2 className="text-xl font-bold text-white mb-4">プロフィール</h2>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={6}
                  disabled={isSubmitting}
                  className="w-full px-4 py-2 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 bg-gray-700 text-white"
                  placeholder="自己紹介文を入力してください"
                />
              </div>

              {/* Charm Points */}
              <div className="bg-gray-800 rounded-xl shadow-md p-6">
                <h2 className="text-xl font-bold text-white mb-4">チャームポイント</h2>
                <input
                  type="text"
                  name="charmPoints"
                  value={formData.charmPoints}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  className="w-full px-4 py-2 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 bg-gray-700 text-white"
                  placeholder="カンマ区切りで入力（例: 笑顔が素敵, 優しい性格, 会話上手）"
                />
              </div>

              {/* Available Options */}
              <div className="bg-gray-800 rounded-xl shadow-md p-6">
                <h2 className="text-xl font-bold text-white mb-4">対応可能オプション</h2>
                <input
                  type="text"
                  name="availableOptions"
                  value={formData.availableOptions}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  className="w-full px-4 py-2 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 bg-gray-700 text-white"
                  placeholder="カンマ区切りで入力（例: 即尺, AF, ローター）"
                />
              </div>

              {/* Status */}
              <div className="bg-gray-800 rounded-xl shadow-md p-6">
                <h2 className="text-xl font-bold text-white mb-4">ステータス</h2>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    name="is_new"
                    checked={formData.is_new}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    className="w-5 h-5 text-pink-600 border-gray-600 rounded focus:ring-pink-500"
                  />
                  <span className="text-gray-200 font-medium">新人として表示</span>
                </label>
              </div>

              {/* Submit Buttons */}
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => router.push('/dashboard')}
                  disabled={isSubmitting}
                  className="flex-1 px-6 py-4 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors font-semibold disabled:opacity-50"
                >
                  キャンセル
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 px-6 py-4 bg-gradient-to-r from-pink-600 to-purple-600 text-white rounded-lg hover:from-pink-700 hover:to-purple-700 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <Save size={20} />
                  <span>{isSubmitting ? '登録中...' : '登録する'}</span>
                </button>
              </div>

              <div className="bg-green-50 border-l-4 border-green-400 p-4 rounded">
                <p className="text-sm text-green-800">
                  <strong>Supabase統合版:</strong> データベースに実際に保存されます。画像もSupabaseストレージにアップロードされます。
                </p>
              </div>
            </form>
          </div>
        </main>
      </div>
    );
  }
