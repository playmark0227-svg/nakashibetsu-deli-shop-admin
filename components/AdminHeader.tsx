'use client';

import Link from 'next/link';
import { Shield, Home, Users, Store } from 'lucide-react';
import { usePathname } from 'next/navigation';

export default function AdminHeader() {
  const pathname = usePathname();

  const isActive = (path: string) => {
    return pathname.startsWith(path);
  };

  return (
    <header className="bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800 text-white shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between py-4">
          <Link href="/admin" className="text-2xl font-bold hover:opacity-80 transition-opacity flex items-center gap-2">
            <Shield size={32} />
            <span className="bg-white text-gray-800 px-3 py-1 rounded-lg">管理画面</span>
          </Link>

          <nav className="flex items-center space-x-6">
            <Link 
              href="/admin" 
              className={`hover:text-gray-300 transition-colors font-medium flex items-center gap-2 ${
                pathname === '/admin' ? 'text-blue-300' : ''
              }`}
            >
              <Home size={18} />
              ダッシュボード
            </Link>
            <Link 
              href="/admin/girls" 
              className={`hover:text-gray-300 transition-colors font-medium flex items-center gap-2 ${
                isActive('/admin/girls') ? 'text-blue-300' : ''
              }`}
            >
              <Users size={18} />
              キャスト管理
            </Link>
            <Link 
              href="/admin/shops" 
              className={`hover:text-gray-300 transition-colors font-medium flex items-center gap-2 ${
                isActive('/admin/shops') ? 'text-blue-300' : ''
              }`}
            >
              <Store size={18} />
              店舗管理
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
