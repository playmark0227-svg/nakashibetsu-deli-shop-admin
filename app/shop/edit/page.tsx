'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getSession, logout } from '@/lib/auth';
import { getShopById, updateShop } from '@/lib/api/shops';
import { uploadImage, resizeImage } from '@/lib/storage';
import { Shop } from '@/lib/supabase';
import { Store, LogOut, Save, Upload, X } from 'lucide-react';

export default function ShopEditPage() {
  const router = useRouter();
  const [session, setSession] = useState<any>(null);
  const [shop, setShop] = useState<Shop | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string>('');

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    business_hours: '',
    description: '',
  });

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  useEffect(() => {
    const auth = getSession();
    if (!auth) {
      router.push('/login');
      return;
    }
    setSession(auth);

    const fetchShop = async () => {
      try {
        const shopData = await getShopById(auth.shopId);
        if (shopData) {
          setShop(shopData);
          setFormData({
            name: shopData.name,
            phone: shopData.phone || '',
            address: shopData.address || '',
            business_hours: shopData.business_hours || '',
            description: shopData.description || '',
          });
          setImagePreview(shopData.image_url);
        }
      } catch (error) {
        console.error('Error fetching shop:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchShop();
  }, [router]);

  const handleLogout = () => {
    if (confirm('ログアウトしますか？')) {
      logout();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('ファイルサイズは5MB以下にしてください');
        return;
      }

      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        alert('画像ファイル（JPG, PNG, GIF, WebP）のみアップロードできます');
        return;
      }

      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(shop?.image_url || null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shop) return;

    setIsSubmitting(true);
    try {
      let imageUrl = shop.image_url;

      if (imageFile) {
        setUploadProgress('画像をリサイズ中...');
        const resizedBlob = await resizeImage(imageFile, 1200, 800);
        
        setUploadProgress('画像をアップロード中...');
        const extension = imageFile.name.split('.').pop() || 'jpg';
        const fileName = `shops/${shop.id}.${extension}`;
        imageUrl = await uploadImage(resizedBlob, fileName, 'shop-images');
        
        setUploadProgress('');
      }

      const updateData = {
        ...formData,
        image_url: imageUrl,
        updated_at: new Date().toISOString(),
      };

      await updateShop(shop.id, updateData);
      alert('店舗情報を更新しました！');
      router.push('/dashboard');
    } catch (error: any) {
      console.error('Error updating shop:', error);
      alert('更新に失敗しました: ' + error.message);
    } finally {
      setIsSubmitting(false);
      setUploadProgress('');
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

  if (!shop || !session) {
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
                <h1 className="text-xl font-bold text-white">{session.shopName}</h1>
                <p className="text-sm text-gray-400">店舗情報編集</p>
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
          <button
            onClick={() => router.push('/dashboard')}
            className="text-gray-400 hover:text-gray-300 mb-6 transition-colors"
          >
            ← ダッシュボードに戻る
          </button>

          <h1 className="text-3xl font-bold text-white mb-8">
            店舗情報の編集
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Image Upload */}
            <div className="bg-gray-800 rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold text-white mb-4">店舗画像</h2>
              <div className="flex flex-col md:flex-row gap-6">
                <div className="flex-shrink-0">
                  <div className="w-64 h-80 bg-gradient-to-br from-blue-200 to-purple-200 rounded-lg flex items-center justify-center overflow-hidden">
                    {imagePreview ? (
                      <img 
                        src={`${imagePreview}?t=${Date.now()}`}
                        alt="店舗画像" 
                        className="w-full h-full object-cover" 
                      />
                    ) : (
                      <Store className="text-gray-400" size={80} />
                    )}
                  </div>
                </div>
                <div className="flex-1">
                  <label className="block">
                    <span className="sr-only">画像を選択</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={isSubmitting}
                      className="block w-full text-sm text-gray-400
                        file:mr-4 file:py-2 file:px-4
                        file:rounded-lg file:border-0
                        file:text-sm file:font-semibold
                        file:bg-blue-600 file:text-white
                        hover:file:bg-blue-700
                        file:cursor-pointer cursor-pointer
                        disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                  </label>
                  <p className="mt-2 text-sm text-gray-400">
                    PNG, JPG, GIF, WebP（最大5MB）
                  </p>
                  {imageFile && (
                    <button
                      type="button"
                      onClick={removeImage}
                      className="mt-4 flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                      <X size={16} />
                      <span>画像を削除</span>
                    </button>
                  )}
                  {uploadProgress && (
                    <div className="mt-4 text-blue-400 text-sm">
                      {uploadProgress}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Shop Info */}
            <div className="bg-gray-800 rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold text-white mb-4">基本情報</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">
                    店舗名 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    disabled={isSubmitting}
                    className="w-full px-4 py-2 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-700 text-white disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">
                    電話番号
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    className="w-full px-4 py-2 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-700 text-white disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">
                    住所
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    className="w-full px-4 py-2 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-700 text-white disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">
                    営業時間
                  </label>
                  <input
                    type="text"
                    name="business_hours"
                    value={formData.business_hours}
                    onChange={handleChange}
                    placeholder="例: 10:00-翌5:00"
                    disabled={isSubmitting}
                    className="w-full px-4 py-2 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-700 text-white disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">
                    店舗説明
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={4}
                    disabled={isSubmitting}
                    className="w-full px-4 py-2 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-700 text-white disabled:opacity-50"
                  />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => router.push('/dashboard')}
                disabled={isSubmitting}
                className="flex-1 px-6 py-4 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                キャンセル
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <Save size={20} />
                <span>{isSubmitting ? '保存中...' : '保存する'}</span>
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
