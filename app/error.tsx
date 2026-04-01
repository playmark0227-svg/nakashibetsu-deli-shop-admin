'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Error:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-gray-800 rounded-2xl shadow-xl p-8 text-center border border-gray-700">
        <div className="mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-900/30 mb-4">
            <AlertTriangle className="text-red-500" size={32} />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">
            エラーが発生しました
          </h1>
          <p className="text-gray-400">
            申し訳ございません。処理中に問題が発生しました。
          </p>
        </div>

        {error.message && (
          <div className="mb-6 p-4 bg-red-900/20 rounded-lg border border-red-800">
            <p className="text-sm text-red-400 font-mono break-all">
              {error.message}
            </p>
          </div>
        )}

        <div className="space-y-3">
          <button
            onClick={reset}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-lg transition-all font-semibold"
          >
            <RefreshCw size={20} />
            <span>再試行する</span>
          </button>

          <Link
            href="/dashboard"
            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-all font-semibold"
          >
            <Home size={20} />
            <span>ダッシュボードへ</span>
          </Link>
        </div>

        <p className="mt-6 text-xs text-gray-500">
          問題が解決しない場合は、ページを更新するか管理者にお問い合わせください。
        </p>
      </div>
    </div>
  );
}
